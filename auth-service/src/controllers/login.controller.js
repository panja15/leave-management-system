import jwt from "jsonwebtoken";

import { logger, buildLogMeta } from "../utils/logger.js";
import { loginUser } from "../services/auth.service.js";

export const loginController = async (req, res, next) => {
  try {
    const cid = req.correlationId;
    const email = req.body.email;
    const password = req.body.password;

    const resultToken = await loginUser(cid, email, password);

    logger.info({
      ...buildLogMeta(req),
      message: "User logged in successfully",
      statusCode: 200,
    });

    res.status(200).json({
      success: true,
      token: resultToken,
      message: "Login successful",
    });
  } catch (error) {
    next(error);
  }
};
