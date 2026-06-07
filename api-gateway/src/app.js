import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";

import { config } from "./config/index.js";
import AppError from "./utils/appError.js";
import { logger, defaultLogMeta } from "./utils/logger.js";
import discovery from "./clients/consul.client.js";
import { isAuth } from "./middlewares/is-auth.middleware.js";
import { apiRateLimiter } from "./middlewares/rate-limit.middleware.js";
import { correlationMiddleware } from "./middlewares/correlation.middleware.js";
import { requestResponseLogger } from "./middlewares/requestResponseLogger.middleware.js";
import { authProxy } from "./routes/authProxy.route.js";
import { leavesProxy } from "./routes/leaveProxy.route.js";
import { employeeProxy } from "./routes/employeeProxy.route.js";

const app = express();

app.set("trust proxy", 1);
app.use(apiRateLimiter);

app.get("/health", (req, res, next) => {
  res.status(200).json({
    status: "UP",
  });
});

app.use(correlationMiddleware);
app.use(requestResponseLogger);

app.use("/api/v1/auth", authProxy);
app.use("/api/v1/employees", isAuth, employeeProxy);
app.use("/api/v1/leaves", isAuth, leavesProxy);

app.use((req, res, next) => {
  const error = new AppError(
    `Cannot find ${req.originalUrl} on this server`,
    404,
    "ROUTE_NOT_FOUND",
  );
  next(error);
});

app.use((error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  const errorMessage = error.message || "Internal Server Error";
  const errorCode = error.errorCode || "INTERNAL_SERVER_ERROR";

  logger.error({
    ...defaultLogMeta(req),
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

app.listen(3000, async () => {
  await discovery.registerService({
    name: config.SERVICE_NAME,
    id: `${config.SERVICE_NAME}-${config.PORT}`,
    address: config.SERVICE_HOST,
    port: config.PORT,
  });

  logger.info({
    ...defaultLogMeta({}),
    message: `${config.SERVICE_NAME} - ${config.NODE_ENV} - is running on port ${config.PORT}`,
    statusCode: 202,
  });
});
