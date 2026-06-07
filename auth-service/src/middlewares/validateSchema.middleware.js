import { z, ZodError } from "zod";
import AppError from "../utils/appError.js";

export const validateSchema =
  (schema, source = "body") =>
  (req, res, next) => {
    try {
      const validatedData = schema.parse(req[source]);
      req.validatedData = validatedData;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        // return res.status(400).json({
        //   success: false,
        //   errors: error.flatten().fieldErrors,
        // });

        return next(
          new AppError(
            error.issues
              .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
              .join(", "),
            400,
            "VALIDATION_ERROR",
          ),
        );
      }

      next(error);
    }
  };
