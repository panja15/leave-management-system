import User from "../models/user.model.js";
import { logger } from "../utils/logger.js";

export const finduserByEmail = async (correlationId, email) => {
  logger.info({
    correlationId,
    message: "DB Call: Fetching user creds...",
  });

  return await User.findOne({ email });
};
