import fs from "fs";
import path from "path";
import { env } from "../config/env.js";

export const ensureStorage = () => {
  fs.mkdirSync(env.uploadDir, { recursive: true });
  fs.mkdirSync(env.processedDir, { recursive: true });
  fs.mkdirSync(env.thumbnailDir, { recursive: true });
};

export const createStoredFileName = (originalName) => {
  const extension = path.extname(originalName);
  const basename = path.basename(originalName, extension).replace(/[^a-zA-Z0-9-_]/g, "-");
  return `${Date.now()}-${basename}${extension}`;
};
