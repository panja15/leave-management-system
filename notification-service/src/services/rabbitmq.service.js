import amqp from "amqplib";

import { config } from "../config/index.js";
import { logger } from "../utils/logger.js";
import AppError from "../utils/appError.js";

let channel;

const EXCHANGE_NAME = config.EXCHANGE_NAME;
const QUEUE_NAME = config.QUEUE_NAME;

export const connectRabbitMQ = async () => {
  let retries = 10;

  while (retries > 0) {
    try {
      const connection = await amqp.connect(config.RABBITMQ_URL);
      channel = await connection.createChannel();

      await channel.assertExchange(EXCHANGE_NAME, "direct", { durable: true });
      await channel.assertQueue(QUEUE_NAME, { durable: true });

      await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, "leave.applied");
      await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, "leave.cancelled");
      await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, "leave.approved");
      await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, "leave.rejected");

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
