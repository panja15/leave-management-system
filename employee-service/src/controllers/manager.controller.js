import AppError from "../utils/appError.js";
import { logger } from "../utils/logger.js";
import {
  fetchEmployeeByEmpCode,
  fetchTeamByManagerCode,
} from "../repositories/employee.respository.js";

export const getManagerTeam = async (req, res, next) => {
  try {
    const managerId = req.empId;
    const correlationId = req.correlationId;

    logger.info({
      correlationId,
      message: "Operation: Get Manager's Team",
    });

    const employee = await fetchEmployeeByEmpCode(correlationId, managerId);
    if (!employee) {
      throw new AppError("Employee not found", 404, "NOT_FOUND");
    }

    const team = await fetchTeamByManagerCode(correlationId, managerId);
    if (!team) {
      throw new AppError("Team not found", 404, "NOT_FOUND");
    }

    res.status(200).json({
      success: true,
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployeeDetails = async (req, res, next) => {
  try {
    const managerId = req.empId;
    const correlationId = req.correlationId;
    const employeeId = req.params.empid;

    logger.info({
      correlationId,
      message: "Operation: Get Manager's EMP details by EMP_id",
    });

    const employee = await fetchEmployeeByEmpCode(correlationId, employeeId);
    if (!employee) {
      throw new AppError("Employee not found", 404, "NOT_FOUND");
    }
    if (employee.manager_id !== managerId) {
      throw new AppError("Access denied", 403, "FORBIDDEN");
    }

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};
