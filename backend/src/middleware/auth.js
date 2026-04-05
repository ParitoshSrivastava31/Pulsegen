import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

export const protect = async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  const queryToken = typeof req.query.token === "string" ? req.query.token : null;

  if (!authHeader?.startsWith("Bearer ") && !queryToken) {
    next(new AppError("Authentication required", 401));
    return;
  }

  const token = authHeader?.startsWith("Bearer ") ? authHeader.replace("Bearer ", "") : queryToken;

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (payload.purpose === "stream" && req.path.endsWith("/stream")) {
      if (payload.videoId !== req.params.id) {
        next(new AppError("Invalid stream token", 401));
        return;
      }
    }

    const user = await User.findById(payload.sub).select("-password");

    if (!user || !user.isActive) {
      next(new AppError("User not found", 401));
      return;
    }

    req.user = user;
    next();
  } catch {
    next(new AppError("Invalid or expired token", 401));
  }
};
