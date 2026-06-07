import { z, ZodError } from "zod";

export const validateSchema =
  (schema, source = "body") =>
  (req, res, next) => {
    try {
      const validatedData = schema.parse(req[source]);
      req.validatedData = validatedData;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          errors: error.flatten().fieldErrors,
        });
      }

      next(error);
    }
  };
