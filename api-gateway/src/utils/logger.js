import winston from "winston";

import { config } from "../config/index.js";

const { combine, timestamp, json, printf } = winston.format;

export const defaultLogMeta = (req) => ({
  method: req?.method ?? null,
  path: req?.originalUrl ?? null,
  correlationId: req?.correlationId ?? null,
  userId: req?.user?.emp_code || null,
});

export const logger = winston.createLogger({
  level: config.LOG_LEVEL,
  defaultMeta: { service: config.SERVICE_NAME },
  format: combine(
    // timestamp(),
    // json(),
    printf((info) =>
      JSON.stringify({
        timestamp: info.timestamp,
        level: info.level,
        service: info.service ?? null,
        correlationId: info.correlationId ?? null,
        statusCode: info.statusCode ?? null,
        method: info.method ?? null,
        path: info.path ?? null,
        durationMs: info.durationMs ?? null,
        userId: info.userId ?? null,
        message: info.message ?? null,
      }),
    ),
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({
      filename: config.LOG_FILE_PATH,
    }),
  ],
});
