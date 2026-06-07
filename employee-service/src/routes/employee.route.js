import express from "express";

import { authorize } from "../middlewares/authorize.middleware.js";
import { getEmployeeProfile } from "../controllers/employee.controller.js";
import {
  getEmployeeDetails,
  getManagerTeam,
} from "../controllers/manager.controller.js";

const router = express.Router();

router.get("/me", getEmployeeProfile);

router.get("/team", authorize("MANAGER"), getManagerTeam);
router.get("/profile/:empid", authorize("MANAGER"), getEmployeeDetails);

export default router;
