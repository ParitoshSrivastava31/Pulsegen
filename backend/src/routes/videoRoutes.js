import { Router } from "express";
import {
  deleteVideo,
  getVideo,
  issueStreamToken,
  listVideos,
  streamVideo,
  updateVideo,
  uploadVideoAsset
} from "../controllers/videoController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";
import { uploadVideo } from "../middleware/upload.js";

const router = Router();

router.use(protect);
router.get("/", listVideos);
router.get("/:id", getVideo);
router.get("/:id/stream-token", issueStreamToken);
router.get("/:id/stream", streamVideo);
router.post("/upload", authorize("editor", "admin"), uploadVideo.single("video"), uploadVideoAsset);
router.patch("/:id", authorize("editor", "admin"), updateVideo);
router.delete("/:id", authorize("editor", "admin"), deleteVideo);

export default router;
