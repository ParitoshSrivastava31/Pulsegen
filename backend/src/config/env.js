import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, "..", "..");

export const env = {
  port: Number(process.env.PORT || 4000),
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/pulse",
  jwtSecret: process.env.JWT_SECRET || "development-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  uploadDir: path.resolve(backendRoot, process.env.UPLOAD_DIR || "storage/uploads"),
  processedDir: path.resolve(backendRoot, process.env.PROCESSED_DIR || "storage/processed"),
  thumbnailDir: path.resolve(backendRoot, process.env.THUMBNAIL_DIR || "storage/thumbnails"),
  maxVideoSizeMb: Number(process.env.MAX_VIDEO_SIZE_MB || 200)
  ,
  ffmpegPath:
    process.env.FFMPEG_PATH ||
    "C:\\Users\\parit\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-8.1-full_build\\bin\\ffmpeg.exe",
  ffprobePath:
    process.env.FFPROBE_PATH ||
    "C:\\Users\\parit\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-8.1-full_build\\bin\\ffprobe.exe"
};
