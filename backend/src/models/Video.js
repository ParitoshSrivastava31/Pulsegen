import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    category: { type: String, default: "general", trim: true },
    tags: { type: [String], default: [] },
    visibility: { type: String, enum: ["private", "organization"], default: "private" },
    status: { type: String, enum: ["uploaded", "processing", "ready", "failed"], default: "uploaded" },
    sensitivity: { type: String, enum: ["pending", "safe", "flagged"], default: "pending" },
    processingProgress: { type: Number, default: 0 },
    processingStage: { type: String, default: "queued" },
    sensitivityReason: { type: String, default: "Awaiting analysis" },
    reviewNotes: { type: String, default: "", trim: true },
    fileName: { type: String, required: true },
    originalFileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    storagePath: { type: String, required: true },
    processedFileName: { type: String, default: "" },
    processedMimeType: { type: String, default: "video/mp4" },
    processedFileSize: { type: Number, default: 0 },
    processedStoragePath: { type: String, default: "" },
    thumbnailPath: { type: String, default: "" },
    durationSeconds: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    bitrateKbps: { type: Number, default: 0 },
    processingError: { type: String, default: "" },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignedUsers: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: []
    },
    organizationId: { type: String, required: true, index: true }
  },
  { timestamps: true }
);

export const Video = mongoose.model("Video", videoSchema);
