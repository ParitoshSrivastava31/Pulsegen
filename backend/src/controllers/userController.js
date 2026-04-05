import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { validateRole } from "../utils/validation.js";

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  organizationId: user.organizationId,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

export const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ organizationId: req.user.organizationId })
    .sort({ createdAt: 1 })
    .select("-password");

  res.json({ users: users.map(sanitizeUser) });
});

export const updateUser = asyncHandler(async (req, res) => {
  const targetUser = await User.findOne({
    _id: req.params.id,
    organizationId: req.user.organizationId
  });

  if (!targetUser) {
    throw new AppError("User not found", 404);
  }

  if (req.body.role) {
    targetUser.role = validateRole(req.body.role);
  }

  if (typeof req.body.isActive !== "undefined") {
    targetUser.isActive = Boolean(req.body.isActive);
  }

  await targetUser.save();
  res.json({ user: sanitizeUser(targetUser) });
});
