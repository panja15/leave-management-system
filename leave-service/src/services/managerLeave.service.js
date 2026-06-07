import AppError from "../utils/appError.js";
import { logger } from "../utils/logger.js";
import { LeaveRequest } from "../models/LeaveRequest.model.js";
import { getEmployeeLeaveBalance } from "../repositories/leaveBalance.repository.js";
import {
  findEmployeeLeaveRecord,
  updateLeaveRecord,
} from "../repositories/leaveRecord.repository.js";
import { publishNotification } from "../publishers/notification.publisher.js";
import { getDynamicLeaveRequest } from "./employeeLeave.service.js";

export const getEmployeeLeaves = async (correlationId, managerId, params) => {
  try {
    logger.info({
      correlationId,
      message: "Operation: GET EMP/Empoyees leave requests...",
    });

    const filters = { ...params, managerId };
    const filteredLeaves = await getDynamicLeaveRequest(correlationId, filters);

    return filteredLeaves;
  } catch (error) {
    throw error;
  }
};

export const approveEmpLeave = async (correlationId, managerId, leaveId) => {
  try {
    logger.info({
      correlationId,
      message: "Operation: Approve EMP leave request...",
    });
    const leave = await findEmployeeLeaveRecord({
      correlationId,
      key: "_id",
      value: leaveId,
    });

    if (!leave) {
      throw new AppError("Leave request not found", 404, "NOT_FOUND");
    }

    if (leave.managerId !== managerId) {
      throw new AppError("Access denied", 403, "FORBIDDEN");
    }

    if (leave.status !== "PENDING") {
      throw new AppError(
        "Only pending leaves can be approved",
        400,
        "INVALID_REQUEST",
      );
    }

    const leaveBalance = await getEmployeeLeaveBalance({
      correlationId,
      employeeId: leave.employeeId,
    });
    const balance = leaveBalance.balances.find(
      (item) => item.leaveType === leave.leaveType,
    );

    if (!balance) {
      throw new AppError("Leave balance not found", 404, "NOT_FOUND");
    }

    if (balance.remaining < leave.totalDays) {
      throw new AppError("Insufficient leave balance", 400, "INSUFF_BALANCE");
    }

    balance.used += leave.totalDays;
    balance.remaining -= leave.totalDays;
    await leaveBalance.save();

    const leaveRequest = await updateLeaveRecord({
      correlationId,
      leave,
      status: "APPROVED",
      reviewedBy: managerId,
      reviewedAt: new Date(),
    });

    await publishNotification("leave.approved", {
      correlationId,
      type: "LEAVE_APPROVED",
      employeeId: leaveRequest.employeeId,
      managerId: leaveRequest.managerId,
      leaveId: leaveRequest._id,
      leaveType: leaveRequest.leaveType,
    });

    return leaveRequest;
  } catch (error) {
    throw error;
  }
};

export const rejectEmpLeave = async (
  correlationId,
  managerId,
  leaveId,
  rejectionReason,
) => {
  try {
    logger.info({
      correlationId,
      message: "Operation: Reject EMP leave request...",
    });

    const leave = await findEmployeeLeaveRecord({
      correlationId,
      key: "_id",
      value: leaveId,
    });

    if (!leave) {
      throw new AppError("Leave request not found", 404, "NOT_FOUND");
    }

    if (leave.managerId !== managerId) {
      throw new AppError("Access denied", 403, "FORBIDDEN");
    }

    if (leave.status !== "PENDING") {
      throw new AppError(
        "Only pending leaves can be approved",
        400,
        "INVALID_REQUEST",
      );
    }

    const leaveRequest = await updateLeaveRecord({
      correlationId,
      leave,
      status: "REJECTED",
      reviewedBy: managerId,
      reviewedAt: new Date(),
      rejectionReason,
    });

    await publishNotification("leave.rejected", {
      correlationId,
      type: "LEAVE_REJECTED",
      employeeId: leaveRequest.employeeId,
      managerId: leaveRequest.managerId,
      leaveId: leaveRequest._id,
      leaveType: leaveRequest.leaveType,
    });

    return leaveRequest;
  } catch (error) {
    throw error;
  }
};
