class AppError extends Error {
  constructor(message, statusCode = 500, errorCode = "APP_ERROR") {
    super(message);

    // 1. Set the error name explicitly
    this.name = this.constructor.name;

    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.success = false;

    // 2. Distinguish between operational errors and programming bugs
    this.isOperational = true;

    // 3. Clean up the stack trace
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
