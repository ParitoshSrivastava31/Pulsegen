import { AppError } from "./AppError.js";

const roleValues = ["viewer", "editor", "admin"];
const visibilityValues = ["private", "organization"];

const normalizeText = (value) => (typeof value === "string" ? value.trim() : "");

export const normalizeOrganizationCode = (value) => normalizeText(value).toUpperCase();

export const requireFields = (payload, fields) => {
  fields.forEach((field) => {
    if (!normalizeText(payload[field])) {
      throw new AppError(`${field} is required`, 400);
    }
  });
};

export const parseTags = (value) =>
  normalizeText(value)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

export const validateEmail = (value) => {
  const email = normalizeText(value).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError("A valid email is required", 400);
  }

  return email;
};

export const validateRole = (value) => {
  if (!roleValues.includes(value)) {
    throw new AppError("Invalid role", 400);
  }

  return value;
};

export const validateVisibility = (value) => {
  if (!visibilityValues.includes(value)) {
    throw new AppError("Invalid visibility", 400);
  }

  return value;
};

export const validatePassword = (value) => {
  const password = normalizeText(value);
  if (password.length < 6) {
    throw new AppError("Password must be at least 6 characters", 400);
  }

  return password;
};

export const parseBoolean = (value, fallback = false) => {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    return value.toLowerCase() === "true";
  }

  return fallback;
};

export const parseNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
