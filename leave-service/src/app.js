import express from "express";

import { config } from "./config/index.js";
import { connectDB, seedData } from "./config/db.js";
import AppError from "./utils/appError.js";
import { logger, buildLogMeta } from "./utils/logger.js";
import discovery from "./clients/consul.client.js";
import { internalAuth } from "./middlewares/internalAuth.middlewar.js";
import { headersMiddleware } from "./middlewares/headers.middleware.js";
import { requestResponseLogger } from "./middlewares/requestResponseLogger.middleware.js";
import leavesRouter from "./routes/leaves.route.js";
import { connectRabbitMQ } from "./services/rabbitmq.service.js";

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use(internalAuth);
app.use(headersMiddleware);
app.use(requestResponseLogger);

app.use("/api/v1/leave-service", leavesRouter);

app.use((req, res, next) => {
  const error = new AppError(
    `Cannot find ${req.originalUrl} on this server`,
    404,
    "RESOURCE_NOT_FOUND",
  );
  next(error);
});

app.use((error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  const errorMessage = error.message || "Internal Server Error";
  const errorCode = error.errorCode || "INTERNAL_SERVER_ERROR";

  logger.error({
    ...buildLogMeta(req),
    message: errorMessage,
    statusCode: statusCode,
    errorCode: errorCode,
  });

  res.status(statusCode).json({
    success: false,
    message: errorMessage,
    errorCode: errorCode,
  });
});

app.listen(config.PORT, async () => {
  await connectRabbitMQ();
  await connectDB();
  await seedData();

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
