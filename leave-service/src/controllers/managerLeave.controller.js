import {
  approveEmpLeave,
  getEmployeeLeaves,
  rejectEmpLeave,
} from "../services/managerLeave.service.js";

export const getEmployeeLeavesController = async (req, res, next) => {
  try {
    const cid = req.correlationId;
    const managerId = req.userId;

    const response = await getEmployeeLeaves(cid, managerId, req.query);

    return res.status(200).json({
      success: true,
      data: response.leaves,
      metaData: response.metaData,
    });

    res.status(200).send({
      success: true,
      cancelRequest,
    });
  } catch (error) {
    next(error);
  }
};

export const approveLeaveController = async (req, res, next) => {
  try {
    const cid = req.correlationId;
    const managerId = req.userId;
    const leaveId = req.params.leaveId;

    const request = await approveEmpLeave(cid, managerId, leaveId);

    return res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

export const rejectLeaveController = async (req, res, next) => {
  try {
    const cid = req.correlationId;
    const managerId = req.userId;
    const leaveId = req.params.leaveId;
    const rejectionReason = req.body.rejectionReason;

    const request = await rejectEmpLeave(
      cid,
      managerId,
      leaveId,
      rejectionReason,
    );

    return res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    next(error);
  }
};
