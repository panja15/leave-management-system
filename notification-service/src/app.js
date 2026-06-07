import express from "express";

import { config } from "./config/index.js";
import { logger } from "./utils/logger.js";
import { startConsumer } from "./consumers/notification.consumer.js";
import discovery from "./clients/consul.client.js";
import { connectRabbitMQ, getChannel } from "./services/rabbitmq.service.js";

const app = express();
const channel = getChannel();

app.get("/health", (req, res) => {
  res
    .status(200)
    .json({ status: "ok", broker: channel ? "CONNECTED" : "DISCONNECTED" });
});

app.listen(config.PORT, async () => {
  await connectRabbitMQ();
  await startConsumer();

  await discovery.registerService({
    name: config.SERVICE_NAME,
    id: `${config.SERVICE_NAME}-${config.PORT}`,
    address: config.SERVICE_HOST,
    port: config.PORT,
  });

  logger.info({
    message: `${config.SERVICE_NAME} - ${config.NODE_ENV} - is running on port ${config.PORT}`,
    statusCode: 202,
  });
});
