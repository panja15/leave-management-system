import jwt from "jsonwebtoken";

import AppError from "../utils/appError.js";

export const isAuth = (req, res, next) => {
  const authHeader = req.get("Authorization");

  if (!authHeader) {
    return next(new AppError("Authorization header is missing", 401));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      emp_code: decodedToken.emp_code,
      role: decodedToken.role,
    };

    next();
  } catch (error) {
    return next(new AppError("Invalid or expired token!", 401));
  }
};
