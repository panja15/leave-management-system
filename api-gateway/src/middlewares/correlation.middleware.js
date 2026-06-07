import { v4 as uuidv4 } from "uuid";

export const correlationMiddleware = (req, res, next) => {
  let correlationId = req.headers["x-correlation-id"];

  if (!correlationId) {
    correlationId = uuidv4();
  }

  req.correlationId = correlationId;
  res.setHeader("x-correlation-id", correlationId);

  next();
};
