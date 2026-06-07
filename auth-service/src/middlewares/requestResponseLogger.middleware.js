import { buildLogMeta, logger } from "../utils/logger.js";

export const requestResponseLogger = (req, res, next) => {
  const start = Date.now();

  logger.info({
    ...buildLogMeta(req),
    message: `REQUEST APIOperation: ${req.method} ${req.originalUrl}`,
  });

  res.on("finish", () => {
    logger.info({
      ...buildLogMeta(req),
      statusCode: res.statusCode,
      durationMs: Date.now() - start,
      message: `RESPONSE APIOperation: ${req.method} ${req.originalUrl}`,
    });
  });

  next();
};
