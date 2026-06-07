export const headersMiddleware = (req, res, next) => {
  req.correlationId = req.headers["x-correlation-id"];
  req.empId = req.headers["x-employee-code"];
  req.userRole = req.headers["x-user-role"];

  next();
};
