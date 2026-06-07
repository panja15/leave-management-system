export const headersMiddleware = (req, res, next) => {
  req.correlationId = req.headers["x-correlation-id"];
  req.userId = req.headers["x-employee-code"];
  req.userRole = req.headers["x-user-role"];

  next();
};
