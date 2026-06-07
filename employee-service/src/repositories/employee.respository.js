import { logger } from "../utils/logger.js";
import Employee from "../models/employee.model.js";

export const fetchEmployeeByEmpCode = async (correlationId, employee_code) => {
  logger.info({
    correlationId,
    message: "DB Call: Fetching EMP details...",
  });

  return await Employee.findOne({ employee_code, is_active: true });
};

export const fetchTeamByManagerCode = async (correlationId, manager_code) => {
  logger.info({
    correlationId,
    message: "DB Call: Fetching Manager's Team details...",
  });

  return await Employee.find({
    manager_id: manager_code,
    is_active: true,
    role: "EMPLOYEE",
  });
};
