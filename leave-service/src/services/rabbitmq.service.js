import amqp from "amqplib";

import { config } from "../config/index.js";
import AppError from "../utils/appError.js";
import { logger } from "../utils/logger.js";

let channel;

export const connectRabbitMQ = async () => {
  let retries = 10;

  while (retries > 0) {
    try {
      const connection = await amqp.connect(config.RABBITMQ_URL);

      channel = await connection.createChannel();
      await channel.assertExchange(config.LEAVE_EXCHANGE_NAME, "direct", {
        durable: true,
      });

      logger.info({ message: "RabbitMQ Connected", statusCode: 202 });
      return;
    } catch (error) {
      logger.info({ message: "Waiting for RabbitMQ..." });

      retries--;
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }

  throw new AppError(
    "Unable to connect to RabbitMQ",
    503,
    "SERVICE_UNAVAILABLE",
  );
};

export const getChannel = () => channel;
