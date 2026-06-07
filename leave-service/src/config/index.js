export const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 3002,
  SERVICE_NAME: process.env.SERVICE_NAME || "UnknownService",
  SERVICE_HOST: process.env.SERVICE_HOST || "localhost",
  SERVICE_HEALTH_URL: process.env.SERVICE_HEALTH_URL || "",

  MONGODB_URI: process.env.MONGODB_URI,
  
  RABBITMQ_URL: process.env.RABBITMQ_URL,
  LEAVE_EXCHANGE_NAME: process.env.LEAVE_EXCHANGE_NAME,
  QUEUE_NAME: process.env.QUEUE_NAME,

  LOG_LEVEL: process.env.LOG_LEVEL || "info",
  LOG_FILE_PATH: process.env.LOG_FILE_PATH || "logs/app.log",

  JWT_SECRET: process.env.JWT_SECRET || "",
  INTERNAL_SECRET: process.env.INTERNAL_SECRET || "",

  DISCOVERY_SERVICE_HOST: process.env.DISCOVERY_SERVICE_HOST || "localhost",
  DISCOVERY_SERVICE_PORT: process.env.DISCOVERY_SERVICE_PORT || "8500",
  HEALTH_CHECK_INTERVAL: process.env.HEALTH_CHECK_INTERVAL || "10s",

  AUTH_SERVICE_URL: process.env.AUTH_SERVICE_URL || "",
  EMPLOYEE_SERVICE_URL: process.env.EMPLOYEE_SERVICE_URL || "",
  LEAVE_SERVICE_URL: process.env.LEAVE_SERVICE_URL || "",
};
