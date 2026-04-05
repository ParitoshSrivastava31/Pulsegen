import path from "path";
import { Video } from "../models/Video.js";
import { determineSensitivity } from "../utils/sensitivity.js";
import { probeVideo, transcodeVideo } from "./ffmpegService.js";

let ioInstance;
const activeJobs = new Set();

const emitVideoEvent = (video) => {
  if (!ioInstance) {
    return;
  }

  ioInstance.to(video.organizationId).emit("video:updated", {
    _id: video._id,
    title: video.title,
    status: video.status,
    sensitivity: video.sensitivity,
    sensitivityReason: video.sensitivityReason,
    processingProgress: video.processingProgress,
    processingStage: video.processingStage,
    processingError: video.processingError,
    durationSeconds: video.durationSeconds,
    updatedAt: video.updatedAt
  });
};

const buildSensitivityReason = (video) =>
  video.sensitivity === "flagged"
    ? "Flagged because metadata contains risk keywords such as violence, weapon, blood, nsfw, explicit, or fight."
    : "No configured risk keywords were found in the submitted metadata.";

const updateStage = async (videoId, updates) => {
  const video = await Video.findById(videoId);
  if (!video) {
    return null;
  }

  Object.assign(video, updates);
  await video.save();
  emitVideoEvent(video);
  return video;
};

export const registerProcessingIo = (io) => {
  ioInstance = io;
};

export const queueVideoProcessing = async (videoId) => {
  const key = String(videoId);
  if (activeJobs.has(key)) {
    return;
  }

  activeJobs.add(key);

  try {
    const initialVideo = await updateStage(videoId, {
      status: "processing",
      processingStage: "validating upload",
      processingProgress: 10,
      processingError: ""
    });

    if (!initialVideo) {
      return;
    }

    const metadata = await probeVideo(initialVideo.storagePath);
    const metadataVideo = await updateStage(videoId, {
      processingStage: "extracting metadata",
      processingProgress: 35,
      durationSeconds: metadata.durationSeconds,
      width: metadata.width,
      height: metadata.height,
      bitrateKbps: metadata.bitrateKbps
    });

    if (!metadataVideo) {
      return;
    }

    const sensitivity = determineSensitivity({
      title: metadataVideo.title,
      description: metadataVideo.description,
      tags: metadataVideo.tags,
      category: metadataVideo.category
    });

    const screenedVideo = await updateStage(videoId, {
      processingStage: "screening sensitivity",
      processingProgress: 60,
      sensitivity,
      sensitivityReason:
        sensitivity === "flagged"
          ? "Metadata matched configured sensitive-content keywords."
          : "Metadata passed the configured sensitive-content keyword checks."
    });

    if (!screenedVideo) {
      return;
    }

    const outputBaseName = `${path.parse(screenedVideo.fileName).name}-processed.mp4`;
    const thumbnailName = `${path.parse(screenedVideo.fileName).name}-thumbnail.jpg`;

    const transcoded = await transcodeVideo({
      inputPath: screenedVideo.storagePath,
      outputFileName: outputBaseName,
      thumbnailFileName: thumbnailName
    });

    await updateStage(videoId, {
      status: "ready",
      processingStage: "completed",
      processingProgress: 100,
      sensitivity,
      sensitivityReason: buildSensitivityReason({ sensitivity }),
      processedFileName: outputBaseName,
      processedMimeType: "video/mp4",
      processedFileSize: transcoded.outputFileSize,
      processedStoragePath: transcoded.outputPath,
      thumbnailPath: transcoded.thumbnailPath
    });
  } catch (error) {
    await updateStage(videoId, {
      status: "failed",
      processingStage: "failed",
      processingProgress: 100,
      processingError: error.message
    });
  } finally {
    activeJobs.delete(key);
  }
};

export const resumeIncompleteProcessing = async () => {
  const pendingVideos = await Video.find({
    status: { $in: ["uploaded", "processing"] }
  }).select("_id");

  pendingVideos.forEach((video) => {
    void queueVideoProcessing(video._id);
  });
};
