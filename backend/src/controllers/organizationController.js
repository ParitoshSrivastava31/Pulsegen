import { Organization } from "../models/Organization.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { parseBoolean, parseNumber, validateVisibility } from "../utils/validation.js";

export const getOrganization = asyncHandler(async (req, res) => {
  const organization = await Organization.findOne({ code: req.user.organizationId });

  if (!organization) {
    throw new AppError("Organization not found", 404);
  }

  res.json({ organization });
});

export const updateOrganization = asyncHandler(async (req, res) => {
  const organization = await Organization.findOne({ code: req.user.organizationId });

  if (!organization) {
    throw new AppError("Organization not found", 404);
  }

  if (req.body.name) {
    organization.name = String(req.body.name).trim();
  }

  if (req.body.defaultVisibility) {
    organization.settings.defaultVisibility = validateVisibility(req.body.defaultVisibility);
  }

  if (typeof req.body.maxVideoSizeMb !== "undefined") {
    organization.settings.maxVideoSizeMb = parseNumber(
      req.body.maxVideoSizeMb,
      organization.settings.maxVideoSizeMb
    );
  }

  if (typeof req.body.requireAssignmentsForViewers !== "undefined") {
    organization.settings.requireAssignmentsForViewers = parseBoolean(
      req.body.requireAssignmentsForViewers,
      organization.settings.requireAssignmentsForViewers
    );
  }

  if (typeof req.body.reviewNotesEnabled !== "undefined") {
    organization.settings.reviewNotesEnabled = parseBoolean(
      req.body.reviewNotesEnabled,
      organization.settings.reviewNotesEnabled
    );
  }

  await organization.save();
  res.json({ organization });
});
