import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";
import { Video } from "../models/Video.js";
import { Organization } from "../models/Organization.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { queueVideoProcessing } from "../services/processingService.js";
import { env } from "../config/env.js";
import { buildAccessibleVideoFilter, canManageVideo, canViewVideo } from "../helpers/videoAccess.js";
import { parseTags, validateVisibility } from "../utils/validation.js";

const videoPopulate = [
  { path: "uploadedBy", select: "name email role" },
  { path: "assignedUsers", select: "name email role" }
];

const buildVideoFilters = (req) => {
  const filters = buildAccessibleVideoFilter(req.user);

  if (req.query.status) {
    filters.status = req.query.status;
  }

  if (req.query.sensitivity) {
    filters.sensitivity = req.query.sensitivity;
  }

  if (req.query.visibility) {
    filters.visibility = req.query.visibility;
  }

  if (req.query.search) {
    const searchFilter = [
      { title: { $regex: req.query.search, $options: "i" } },
      { description: { $regex: req.query.search, $options: "i" } },
      { category: { $regex: req.query.search, $options: "i" } },
      { tags: { $elemMatch: { $regex: req.query.search, $options: "i" } } }
    ];

    if (filters.$or) {
      filters.$and = [{ $or: filters.$or }, { $or: searchFilter }];
      delete filters.$or;
    } else {
      filters.$or = searchFilter;
    }
  }

  return filters;
};

const toAssignedUserIds = (assignedUsers) => {
  if (!assignedUsers) {
    return [];
  }

  if (Array.isArray(assignedUsers)) {
    return assignedUsers.filter(Boolean);
  }

  if (typeof assignedUsers === "string") {
    return assignedUsers
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
  }

  return [];
};

const removeStoredFile = (storagePath) => {
  if (storagePath && fs.existsSync(storagePath)) {
    fs.unlinkSync(storagePath);
  }
};

export const listVideos = asyncHandler(async (req, res) => {
  const videos = await Video.find(buildVideoFilters(req))
    .sort({ createdAt: -1 })
    .populate(videoPopulate);

  res.json({ videos });
});

export const uploadVideoAsset = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError("Video file is required", 400);
  }

  if (!req.body.title?.trim()) {
    removeStoredFile(req.file.path);
    throw new AppError("title is required", 400);
  }

  const organization = await Organization.findOne({ code: req.user.organizationId });
  const maxVideoSizeMb = organization?.settings.maxVideoSizeMb || env.maxVideoSizeMb;

  if (req.file.size > maxVideoSizeMb * 1024 * 1024) {
    removeStoredFile(req.file.path);
    throw new AppError(`Video exceeds the organization limit of ${maxVideoSizeMb} MB`, 400);
  }

  const visibility = req.body.visibility
    ? validateVisibility(req.body.visibility)
    : organization?.settings.defaultVisibility || "private";

  const video = await Video.create({
    title: req.body.title.trim(),
    description: req.body.description?.trim() || "",
    category: req.body.category?.trim() || "general",
    tags: parseTags(req.body.tags),
    visibility,
    fileName: req.file.filename,
    originalFileName: req.file.originalname,
    mimeType: req.file.mimetype,
    fileSize: req.file.size,
    storagePath: req.file.path,
    uploadedBy: req.user._id,
    assignedUsers: toAssignedUserIds(req.body.assignedUsers),
    organizationId: req.user.organizationId
  });

  const populatedVideo = await Video.findById(video._id).populate(videoPopulate);
  void queueVideoProcessing(video._id);
  res.status(201).json({ video: populatedVideo });
});

export const getVideo = asyncHandler(async (req, res) => {
  const video = await Video.findOne({
    _id: req.params.id,
    organizationId: req.user.organizationId
  }).populate(videoPopulate);

  if (!video || !canViewVideo(req.user, video)) {
    throw new AppError("Video not found", 404);
  }

  res.json({ video });
});

export const updateVideo = asyncHandler(async (req, res) => {
  const video = await Video.findOne({
    _id: req.params.id,
    organizationId: req.user.organizationId
  });

  if (!video) {
    throw new AppError("Video not found", 404);
  }

  if (!canManageVideo(req.user, video)) {
    throw new AppError("You do not have permission to manage this video", 403);
  }

  ["title", "description", "category", "reviewNotes"].forEach((field) => {
    if (typeof req.body[field] === "string") {
      video[field] = req.body[field].trim();
    }
  });

  if (typeof req.body.tags !== "undefined") {
    video.tags = parseTags(req.body.tags);
  }

  if (typeof req.body.visibility === "string") {
    video.visibility = validateVisibility(req.body.visibility);
  }

  if (typeof req.body.assignedUsers !== "undefined") {
    video.assignedUsers = toAssignedUserIds(req.body.assignedUsers);
  }

  await video.save();
  const populatedVideo = await Video.findById(video._id).populate(videoPopulate);
  res.json({ video: populatedVideo });
});

export const deleteVideo = asyncHandler(async (req, res) => {
  const video = await Video.findOne({
    _id: req.params.id,
    organizationId: req.user.organizationId
  });

  if (!video) {
    throw new AppError("Video not found", 404);
  }

  if (!canManageVideo(req.user, video)) {
    throw new AppError("You do not have permission to delete this video", 403);
  }

  removeStoredFile(video.storagePath);
  removeStoredFile(video.processedStoragePath);
  removeStoredFile(video.thumbnailPath);
  await video.deleteOne();
  res.status(204).send();
});

export const issueStreamToken = asyncHandler(async (req, res) => {
  const video = await Video.findOne({
    _id: req.params.id,
    organizationId: req.user.organizationId
  });

  if (!video || !canViewVideo(req.user, video)) {
    throw new AppError("Video not found", 404);
  }

  if (video.status !== "ready") {
    throw new AppError("Video is not ready for streaming", 409);
  }

  const token = jwt.sign(
    {
      sub: req.user._id.toString(),
      role: req.user.role,
      organizationId: req.user.organizationId,
      videoId: video._id.toString(),
      purpose: "stream"
    },
    env.jwtSecret,
    { expiresIn: "10m" }
  );

  res.json({ token });
});

export const streamVideo = asyncHandler(async (req, res) => {
  const video = await Video.findOne({
    _id: req.params.id,
    organizationId: req.user.organizationId
  });

  if (!video || !canViewVideo(req.user, video)) {
    throw new AppError("Video not found", 404);
  }

  if (video.status !== "ready") {
    throw new AppError("Video is not ready for streaming", 409);
  }

  const sourcePath = video.processedStoragePath || video.storagePath;
  const sourceMimeType = video.processedMimeType || video.mimeType;

  if (!fs.existsSync(sourcePath)) {
    throw new AppError("Stored video file is missing", 404);
  }

  const stat = fs.statSync(sourcePath);
  const range = req.headers.range;

  res.setHeader("Content-Disposition", `inline; filename="${path.basename(video.originalFileName)}"`);

  if (!range) {
    res.writeHead(200, {
      "Content-Length": stat.size,
      "Content-Type": sourceMimeType,
      "Accept-Ranges": "bytes"
    });
    fs.createReadStream(sourcePath).pipe(res);
    return;
  }

  const [startValue, endValue] = range.replace("bytes=", "").split("-");
  const start = Number(startValue);
  const end = endValue ? Number(endValue) : stat.size - 1;

  if (!Number.isFinite(start) || start < 0 || start >= stat.size || end < start) {
    throw new AppError("Invalid range requested", 416);
  }

  const safeEnd = Math.min(end, stat.size - 1);
  const chunkSize = safeEnd - start + 1;

  res.writeHead(206, {
    "Content-Range": `bytes ${start}-${safeEnd}/${stat.size}`,
    "Accept-Ranges": "bytes",
    "Content-Length": chunkSize,
    "Content-Type": sourceMimeType
  });

  fs.createReadStream(sourcePath, { start, end: safeEnd }).pipe(res);
});
