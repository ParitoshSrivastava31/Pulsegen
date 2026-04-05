import { Router } from "express";
import { getOrganization, updateOrganization } from "../controllers/organizationController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

const router = Router();

router.use(protect);
router.get("/", getOrganization);
router.patch("/", authorize("admin"), updateOrganization);

export default router;
