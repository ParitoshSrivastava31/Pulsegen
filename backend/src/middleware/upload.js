import multer from "multer";
import path from "path";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { createStoredFileName, ensureStorage } from "../services/storageService.js";

ensureStorage();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.uploadDir),
  filename: (_req, file, cb) => cb(null, createStoredFileName(file.originalname))
});

const allowedTypes = ["video/mp4", "video/webm", "video/ogg", "video/quicktime"];
const allowedExtensions = [".mp4", ".webm", ".ogg", ".mov"];

export const uploadVideo = multer({
  storage,
  limits: {
    fileSize: env.maxVideoSizeMb * 1024 * 1024
  },
  fileFilter: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (!allowedTypes.includes(file.mimetype) || !allowedExtensions.includes(extension)) {
      cb(new AppError("Only MP4, WebM, OGG, and MOV videos are allowed", 400));
      return;
    }

    cb(null, true);
  }
});
