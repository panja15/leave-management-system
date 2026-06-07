import { z } from "zod";

export const applyLeaveSchema = z
  .object({
    leaveType: z.enum(["PRIVILEGE", "SICK", "CASUAL"]),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    totalDays: z.number().int().positive(),
    reason: z.string().trim().min(5).max(500),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.startDate) <= new Date(data.endDate);
      }

      return true;
    },
    {
      message: "startDate cannot be after endDate",
      path: ["startDate"],
    },
  );

export const leaveQuerySchema = z
  .object({
    status: z.enum(["PENDING", "APPROVED", "REJECTED", "CANCELLED"]).optional(),
    employeeId: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    page: z.coerce.number().optional(),
    limit: z.coerce.number().optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.startDate) <= new Date(data.endDate);
      }

      return true;
    },
    {
      message: "startDate cannot be after endDate",
      path: ["startDate"],
    },
  );

export const leaveIdParamSchema = z.object({
  leaveId: z.string().min(1),
});

export const rejectLeaveSchema = z.object({
  rejectionReason: z.string().min(3),
});
