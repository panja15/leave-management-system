import { logger } from "../utils/logger.js";
import { LeaveRequest } from "../models/LeaveRequest.model.js";

export const findEmployeeLeaveRecord = async ({
  correlationId,
  key,
  value,
}) => {
  logger.info({
    correlationId,
    message: "DB Call: Fetching EMP leave records...",
  });

  return await LeaveRequest.findOne({ [key]: value });
};

// export const findLeaveRecordById = async ({ correlationId, leaveId }) => {
//   logger.info({
//     correlationId,
//     message: "DB Call: Fetching EMP leave record...",
//   });

//   return await LeaveRequest.findById(leaveId);
// };

export const findLeaveRecord = async ({
  correlationId,
  employeeId,
  startDate,
  endDate,
}) => {
  logger.info({
    correlationId,
    message: "DB Call: Fetching EMP leave records by params...",
  });

  return await LeaveRequest.findOne({
    employeeId,
    status: {
      $in: ["PENDING", "APPROVED"],
    },
    startDate: {
      $lte: endDate,
    },
    endDate: {
      $gte: startDate,
    },
  });
};

export const createLeaveRecord = async ({
  correlationId,
  employeeId,
  managerId,
  leaveType,
  startDate,
  endDate,
  totalDays,
  reason,
}) => {
  logger.info({
    correlationId,
    message: "DB Call: Creating EMP leave request...",
  });

  return await LeaveRequest.create({
    employeeId,
    managerId,
    leaveType,
    startDate,
    endDate,
    totalDays,
    reason,
  });
};

export const updateLeaveRecord = async ({
  correlationId,
  leave,
  status,
  reviewedBy = null,
  reviewedAt = null,
  rejectionReason = null,
}) => {
  logger.info({
    correlationId,
    message: "DB Call: Updating EMP leave request...",
  });

  leave.status = status;
  leave.reviewedBy = reviewedBy;
  leave.reviewedAt = reviewedAt;
  leave.rejectionReason = rejectionReason;
  await leave.save();

  return leave;
};
