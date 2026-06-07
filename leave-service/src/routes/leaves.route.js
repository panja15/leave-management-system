import express from "express";

import { authorize } from "../middlewares/authorize.middleware.js";
import { validateSchema } from "../middlewares/validateSchema.middleware.js";
import {
  applyLeave,
  cancelLeave,
  getLeaveBalance,
  getLeaveRecords,
} from "../controllers/employeeLeave.controller.js";
import {
  applyLeaveSchema,
  rejectLeaveSchema,
  leaveQuerySchema,
  leaveIdParamSchema,
} from "../schemas/leave.schema.js";
import {
  getEmployeeLeavesController,
  approveLeaveController,
  rejectLeaveController,
} from "../controllers/managerLeave.controller.js";

const router = express.Router();

router.get("/leave-balance", getLeaveBalance);
router.get(
  "/my-leaves",
  validateSchema(leaveQuerySchema, "query"),
  getLeaveRecords,
);
router.post("/apply", validateSchema(applyLeaveSchema), applyLeave);
router.put(
  "/:leaveId/cancel",
  validateSchema(leaveIdParamSchema, "params"),
  cancelLeave,
);

// for managers only
router.get(
  "/employee-leaves",
  authorize("MANAGER"),
  validateSchema(leaveQuerySchema, "query"),
  getEmployeeLeavesController,
);
router.put(
  "/:leaveId/approve",
  authorize("MANAGER"),
  validateSchema(leaveIdParamSchema, "params"),
  approveLeaveController,
);
router.put(
  "/:leaveId/reject",
  authorize("MANAGER"),
  validateSchema(leaveIdParamSchema, "params"),
  validateSchema(rejectLeaveSchema),
  rejectLeaveController,
);

export default router;
