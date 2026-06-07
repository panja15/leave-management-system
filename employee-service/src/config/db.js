import fs from "fs";
import mongoose from "mongoose";

import { config } from "./index.js";
import { logger } from "../utils/logger.js";
import Employee from "../models/employee.model.js";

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
    const employeeCount = await Employee.countDocuments();

    if (employeeCount === 0) {
      const rawData = fs.readFileSync("./data/seed.json");
      const employeeSeed = JSON.parse(rawData);

      await Employee.insertMany(employeeSeed);
      logger.info({
        message: "Database seeded successfully with initial employees!",
      });
    } else {
      logger.info({
        message: `Database already has ${employeeCount} employees. Skipping seed.`,
      });
    }
  } catch (error) {
    logger.error({ message: `Seeding failed: ${error.message}` });
  }
};

export { connectDB, seedData };
