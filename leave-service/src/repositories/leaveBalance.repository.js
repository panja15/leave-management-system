import { logger } from "../utils/logger.js";
import { LeaveBalance } from "../models/LeaveBalance.model.js";

export const getEmployeeLeaveBalance = async ({correlationId, employeeId}) => {
  logger.info({
    correlationId,
    message: "DB Call: Fetching EMP leave balance...",
  });

  return await LeaveBalance.findOne({ employeeId });
};
