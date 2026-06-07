import { z } from "zod";
import express from "express";

import { loginSchema } from "../schema/login.schema.js";
import { loginController } from "../controllers/login.controller.js";
import { validateSchema } from "../middlewares/validateSchema.middleware.js";

const router = express.Router();

router.post("/login", validateSchema(loginSchema), loginController);

export default router;
