import AppError from "../utils/appError.js";

export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.userRole)) {
      return next(new AppError("Access denied", 403, "FORBIDDEN"));
    }

    next();
  };
