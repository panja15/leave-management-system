import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { config } from "../config/index.js";
import AppError from "../utils/appError.js";
import { logger } from "../utils/logger.js";
import { finduserByEmail } from "../repositories/user.repository.js";

export const loginUser = async (correlationId, email, password) => {
  try {
    logger.info({
      correlationId,
      message: "Operation: Authenticate user creds...",
    });

    console.log(correlationId, email, password)
    const user = await finduserByEmail(correlationId, email);
    if (!user) {
      throw new AppError("No user found with this email!", 404, "NOT_FOUND");
    }

    const isPasswordVaild = await bcrypt.compare(password, user.password);
    if (!isPasswordVaild) {
      throw new AppError("Invalid email or password!", 401, "INVALID_CREDENTIALS");
    }

    const token = await jwt.sign(
      {
        userId: user._id,
        emp_code: user.employee_code,
        role: user.role,
      },
      config.JWT_SECRET,
      { expiresIn: "1h" },
    );

    return token;
  } catch (error) {
    throw error;
  }
};
