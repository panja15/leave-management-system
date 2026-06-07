import AppError from "../utils/appError.js";
import { fetchEmployeeByEmpCode } from "../repositories/employee.respository.js";
import { logger } from "../utils/logger.js";

export const getEmployeeProfile = async (req, res, next) => {
  try {
    const empId = req.empId;
    const correlationId = req.correlationId;

    logger.info({
      correlationId,
      message: "Operation: Get EMP details...",
    });

    const employee = await fetchEmployeeByEmpCode(req.correlationId, req.empId);

    if (!employee) {
      throw new AppError("Employee not found", 404, "NOT_FOUND");
    }

    console.log(employee);
    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};
