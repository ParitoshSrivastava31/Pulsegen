import { Router } from "express";
import { listUsers, updateUser } from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

const router = Router();

router.use(protect);
router.get("/", authorize("editor", "admin"), listUsers);
router.patch("/:id", authorize("admin"), updateUser);

export default router;
