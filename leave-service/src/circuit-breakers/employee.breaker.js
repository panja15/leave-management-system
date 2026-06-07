import CircuitBreaker from "opossum";

import AppError from "../utils/appError.js";
import { getEmployee } from "../clients/employee.client.js";
import { logger } from "../utils/logger.js";

const employeeBreaker = new CircuitBreaker(getEmployee, {
  timeout: 3000,
  errorThresholdPercentage: 50,
  resetTimeout: 10000,
  errorFilter: (err) => {
    return (
      err.statusCode === 400 ||
      err.statusCode === 401 ||
      err.statusCode === 403 ||
      err.statusCode === 404
    );
  },
});

employeeBreaker.fallback((correlationId) => {
  logger.error({
    correlationId,
    message: "Circuit Breaker Fallback Triggered",
  });

  throw new AppError(
    "Service Temporarily Unavailable",
    503,
    "SERVICE_UNAVAILABLE",
  );
});

employeeBreaker.on("open", () => {
  logger.warn({
    message: "Circuit Breaker OPEN: Employee Service",
  });
});

employeeBreaker.on("halfOpen", () => {
  logger.warn({
    message: "Circuit Breaker HALF_OPEN: Employee Service",
  });
});

employeeBreaker.on("close", () => {
  logger.info({
    message: "Circuit Breaker CLOSED: Employee Service",
  });
});

employeeBreaker.on("failure", (error) => {
  logger.error({
    message: `Circuit Breaker Failure: ${error.message}`,
  });
});

employeeBreaker.on("success", () => {
  logger.info({
    message: "Circuit Breaker Success",
  });
});

employeeBreaker.on("timeout", () => {
  logger.error({
    message: "Circuit Breaker Timeout",
  });
});

export default employeeBreaker;
