import fs from "fs";
import mongoose from "mongoose";

import { config } from "./index.js";
import { logger } from "../utils/logger.js";
import { LeaveBalance } from "../models/LeaveBalance.model.js";
import { leaveBalanceSeed } from "../../data/seed.js";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.MONGODB_URI);
    logger.info({
      message: `MongoDB Connected: ${conn.connection.host}`,
    });
  } catch (error) {
    console.log(error);
    logger.error({
      message: `Error connecting to MongoDB: ${error.message}`,
    });
    process.exit(1);
  }
};

export { connectDB };
