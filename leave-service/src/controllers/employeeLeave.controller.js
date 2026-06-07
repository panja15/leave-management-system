import {
  applyForLeave,
  cancelEmployeeLeave,
  fetchLeaveBalance,
  fetchLeaveRecords,
} from "../services/employeeLeave.service.js";

export const getLeaveBalance = async (req, res, next) => {
  try {
    const leaveBalance = await fetchLeaveBalance(req.correlationId, req.userId);

    res.status(200).json({
      success: true,
      balance: leaveBalance,
    });
  } catch (error) {
    next(error);
  }
};

export const getLeaveRecords = async (req, res, next) => {
  try {
    const response = await fetchLeaveRecords(req.correlationId, req.userId, req.query);

    res.status(200).json({
      success: true,
      employee: response.employeeData,
      data: response.filteredLeaves.leaves,
      metaData: response.filteredLeaves.metaData,
    });
  } catch (error) {
    next(error);
  }
};

export const applyLeave = async (req, res, next) => {
  try {
    const leaveRequest = await applyForLeave(
      req.correlationId,
      req.userId,
      req.body,
    );

    res.status(200).json({
      success: true,
      leaveRequest,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelLeave = async (req, res, next) => {
  try {
    const cancelRequest = await cancelEmployeeLeave(
      req.correlationId,
      req.userId,
      req.params.leaveId,
    );

    res.status(200).send({
      success: true,
      cancelRequest,
    });
  } catch (error) {
    next(error);
  }
};
