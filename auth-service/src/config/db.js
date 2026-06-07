import fs from "fs";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { config } from "./index.js";
import { logger } from "../utils/logger.js";
import User from "../models/user.model.js";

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

const seedData = async () => {
  try {
    const employeeCount = await User.countDocuments();
    if (employeeCount === 0) {
      const rawData = fs.readFileSync("./data/seed.json");

      const userSeed = JSON.parse(rawData);
      const hashedPassword = await bcrypt.hash("Password@123", 12);

      const authUsers = userSeed.map((user) => ({
        ...user,
        password: hashedPassword,
      }));

      await User.insertMany(authUsers);

      logger.info({
        message: "Database seeded successfully!",
      });
    } else {
      logger.info({
        message: `Database already has data, Skipping seed.`,
      });
    }
  } catch (error) {
    logger.error({ message: `Seeding failed: ${error.message}` });
  }
};

export { connectDB, seedData };
