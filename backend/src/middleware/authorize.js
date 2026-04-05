import { AppError } from "../utils/AppError.js";

export const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) {
    next(new AppError("You do not have permission to perform this action", 403));
    return;
  }

  next();
};
