import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import { env } from "../config/env.js";

const runProcess = (command, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      windowsHide: true
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
        return;
      }

      reject(new Error(stderr || `Process exited with code ${code}`));
    });
  });

export const ensureMediaDirectories = () => {
  fs.mkdirSync(env.uploadDir, { recursive: true });
  fs.mkdirSync(env.processedDir, { recursive: true });
  fs.mkdirSync(env.thumbnailDir, { recursive: true });
};

export const probeVideo = async (inputPath) => {
  const { stdout } = await runProcess(env.ffprobePath, [
    "-v",
    "quiet",
    "-print_format",
    "json",
    "-show_format",
    "-show_streams",
    inputPath
  ]);

  const metadata = JSON.parse(stdout);
  const videoStream = (metadata.streams || []).find((stream) => stream.codec_type === "video");
  const format = metadata.format || {};

  return {
    durationSeconds: Number(format.duration || 0),
    width: Number(videoStream?.width || 0),
    height: Number(videoStream?.height || 0),
    bitrateKbps: Math.round(Number(format.bit_rate || 0) / 1000)
  };
};

export const transcodeVideo = async ({ inputPath, outputFileName, thumbnailFileName }) => {
  const outputPath = path.join(env.processedDir, outputFileName);
  const thumbnailPath = path.join(env.thumbnailDir, thumbnailFileName);

  await runProcess(env.ffmpegPath, [
    "-y",
    "-i",
    inputPath,
    "-vf",
    "scale='min(1280,iw)':-2",
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "24",
    "-movflags",
    "+faststart",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    outputPath
  ]);

  await runProcess(env.ffmpegPath, [
    "-y",
    "-i",
    outputPath,
    "-ss",
    "00:00:01",
    "-frames:v",
    "1",
    thumbnailPath
  ]);

  const outputStats = fs.statSync(outputPath);

  return {
    outputPath,
    outputFileSize: outputStats.size,
    thumbnailPath
  };
};
