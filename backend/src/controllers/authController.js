import { User } from "../models/User.js";
import { Organization } from "../models/Organization.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { signToken } from "../services/tokenService.js";
import {
  normalizeOrganizationCode,
  requireFields,
  validateEmail,
  validatePassword,
  validateRole
} from "../utils/validation.js";

const buildAuthResponse = (user, organization) => ({
  token: signToken(user),
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    organizationId: user.organizationId,
    isActive: user.isActive
  },
  organization: organization
    ? {
        id: organization._id,
        code: organization.code,
        name: organization.name,
        settings: organization.settings
      }
    : null
});

export const register = asyncHandler(async (req, res) => {
  requireFields(req.body, ["name", "email", "password", "organizationId"]);

  const email = validateEmail(req.body.email);
  const password = validatePassword(req.body.password);
  const organizationId = normalizeOrganizationCode(req.body.organizationId);
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError("Email already in use", 409);
  }

  let organization = await Organization.findOne({ code: organizationId });
  const requestedRole = req.body.role ? validateRole(req.body.role) : "viewer";

  if (!organization) {
    organization = await Organization.create({
      code: organizationId,
      name: req.body.organizationName?.trim() || `${organizationId} Workspace`
    });
  }

  const organizationUserCount = await User.countDocuments({ organizationId });
  const role = organizationUserCount === 0 ? "admin" : requestedRole;

  const user = await User.create({
    name: req.body.name.trim(),
    email,
    password,
    role,
    organizationId
  });

  res.status(201).json(buildAuthResponse(user, organization));
});

export const login = asyncHandler(async (req, res) => {
  requireFields(req.body, ["email", "password"]);

  const email = validateEmail(req.body.email);
  const user = await User.findOne({ email });

  if (!user || !(await user.comparePassword(req.body.password))) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isActive) {
    throw new AppError("Your account has been deactivated", 403);
  }

  user.lastLoginAt = new Date();
  await user.save();

  const organization = await Organization.findOne({ code: user.organizationId });
  res.json(buildAuthResponse(user, organization));
});

export const me = asyncHandler(async (req, res) => {
  const organization = await Organization.findOne({ code: req.user.organizationId });
  res.json({ user: req.user, organization });
});
