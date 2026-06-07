import AppError from "../utils/appError.js";
import { logger } from "../utils/logger.js";
import employeeBreaker from "../circuit-breakers/employee.breaker.js";
import { LeaveRequest } from "../models/LeaveRequest.model.js";
import { getEmployeeLeaveBalance } from "../repositories/leaveBalance.repository.js";
import {
  createLeaveRecord,
  findLeaveRecord,
  findEmployeeLeaveRecord,
  updateLeaveRecord,
} from "../repositories/leaveRecord.repository.js";
import { publishNotification } from "../publishers/notification.publisher.js";
import { calculateWorkingDays } from "../helpers/calculateWorkingDays.helper.js";

export const getDynamicLeaveRequest = async (correlationId, filters) => {
  try {
    logger.info({
      correlationId,
      message: "Operation: Fetch EMP leave records dynamically...",
    });

    const query = {};
    const { status, employeeId, managerId, startDate, endDate, page, limit } =
      filters;

    if (managerId) {
      query.managerId = managerId;
    }

    if (status) {
      query.status = status;
    }

    if (employeeId) {
      query.employeeId = employeeId;
    }

    if (startDate || endDate) {
      query.startDate = {};

      if (startDate) {
        query.startDate.$gte = new Date(startDate);
      }

      if (endDate) {
        query.startDate.$lte = new Date(endDate);
      }
    }

    const qPage = Number(page) || 1;
    const qLimit = Number(limit) || 10;
    const qSkip = (qPage - 1) * qLimit;

    logger.info({
      correlationId,
      message: `DB Call: Fetching leave records...  (status: ${status}, employeeId: ${employeeId}, startDate: ${startDate}, endDate: ${endDate}, page: ${page}, limit: ${limit})`,
    });
    const leaves = await LeaveRequest.find(query)
      .sort({ createdAt: -1 })
      .skip(qSkip)
      .limit(qLimit)
      .lean();

    logger.info({
      correlationId,
      message: "DB Call: Fetching record counts...",
    });
    const qTotal = await LeaveRequest.countDocuments(query);

    console.log(leaves);

    return {
      leaves,
      metaData: {
        page: qPage,
        limit: qLimit,
        total: qTotal,
        totalPages: Math.ceil(qTotal / qLimit),
      },
    };
  } catch (error) {
    throw error;
  }
};

export const fetchLeaveBalance = async (correlationId, employeeId) => {
  try {
    logger.info({
      correlationId,
      message: "Operation: Fetch EMP leave balance...",
    });

    const leaveBalance = await getEmployeeLeaveBalance({
      correlationId,
      employeeId,
    });

    if (!leaveBalance) {
      throw new AppError(
        "Leave balance not found for employee ID: " + employeeId,
        404,
        "NOT_FOUND",
      );
    }

    return leaveBalance;
  } catch (error) {
    throw error;
  }
};

export const fetchLeaveRecords = async (correlationId, employeeId, params) => {
  try {
    logger.info({
      correlationId,
      message: "Operation: Fetch EMP leave records...",
    });

    const filters = { ...params, employeeId };
    const filteredLeaves = await getDynamicLeaveRequest(correlationId, filters);

    if (!filteredLeaves || filteredLeaves.length === 0) {
      throw new AppError("No Leave Records found", 404, "NOT_FOUND");
    }

    const employeeData = await employeeBreaker.fire(correlationId, employeeId);

    return { filteredLeaves, employeeData };
  } catch (error) {
    throw error;
  }
};

export const applyForLeave = async (correlationId, employeeId, payload) => {
  try {
    logger.info({
      correlationId,
      message: "Operation: Apply leave for EMP...",
    });

    const { leaveType, startDate, endDate, reason } = payload;

    const start = new Date(startDate);
    const end = new Date(endDate);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      throw new AppError("Past dates are not allowed", 400, "INVALID_DATE");
    }

    if (start > end) {
      throw new AppError(
        "Start date cannot be after end date",
        400,
        "INVALID_DATE",
      );
    }

    const totalDays = calculateWorkingDays(start, end);
    if (totalDays <= 0) {
      throw new AppError(
        "No working days selected",
        400,
        "INVALID_LEAVE_DATES",
      );
    }

    const overlap = await findLeaveRecord({
      correlationId,
      employeeId,
      startDate: start,
      endDate: end,
    });

    if (overlap) {
      throw new AppError(
        "You have a overlapping leave request!",
        400,
        "LEAVE_ALREADY_EXISTS",
      );
    }

    const leaveBalance = await getEmployeeLeaveBalance({
      correlationId,
      employeeId,
    });

    console.log(leaveBalance?.balances);
    const balance = leaveBalance?.balances.find(
      (balance) => balance.leaveType === leaveType,
    );

    if (!balance) {
      logger.info({
        message: "Invalid leave type selected by user",
        statusCode: "400",
      });
      throw new AppError("Invalid leave type", 400, "INVALID_LEAVE_TYPE");
    }

    if (balance.remaining < totalDays) {
      logger.info({
        message: "Insufficient leave balanc",
        statusCode: "400",
      });
      throw new AppError("Insufficient leave balance", 400, "INSUFF_BALANCE");
    }

    const employeeData = await employeeBreaker.fire(correlationId, employeeId);

    const leaveRequest = await createLeaveRecord({
      correlationId,
      employeeId,
      managerId: employeeData.manager_id,
      leaveType,
      startDate,
      endDate,
      totalDays,
      reason,
    });

    await publishNotification("leave.applied", {
      correlationId,
      type: "LEAVE_APPLIED",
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

export const cancelEmployeeLeave = async (
  correlationId,
  employeeId,
  leaveId,
) => {
  logger.info({
    correlationId,
    message: "Operation: Cancel pending leave for EMP...",
  });

  const leave = await findEmployeeLeaveRecord({
    correlationId,
    key: "_id",
    value: leaveId,
  });

  console.log(leave)

  if (!leave) {
    throw new AppError("Leave request not found", 404, "NOT_FOUND");
  }

  if (leave.employeeId !== employeeId) {
    throw new AppError("Unauthorized", 403, "UNAUTHORIZED");
  }

  if (leave.status !== "PENDING") {
    throw new AppError(
      "Only pending leave requests can be cancelled",
      400,
      "INVALID_REQUEST",
    );
  }

  const leaveUpdate = await updateLeaveRecord({
    correlationId,
    leave,
    status: "CANCELLED",
  });

  await publishNotification("leave.cancelled", {
    correlationId,
    type: "LEAVE_CANCELLED",
    employeeId: leaveUpdate.employeeId,
    managerId: leaveUpdate.managerId,
    leaveId: leaveUpdate._id,
    leaveType: leaveUpdate.leaveType,
  });

  return leaveUpdate;
};
