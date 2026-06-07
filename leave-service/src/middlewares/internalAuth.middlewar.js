import { config } from "../config/index.js";
import AppError from "../utils/appError.js";

export const internalAuth = (req, res, next) => {
  if (req.headers["x-internal-secret"] !== config.INTERNAL_SECRET) {
    return next(new AppError("Access denied", 403, "FORBIDDEN"));
  }

  next();
};
