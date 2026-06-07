import mongoose from "mongoose";

const leaveBalanceSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    balances: [
      {
        leaveType: {
          type: String,
          enum: ["SICK", "CASUAL", "PRIVILEGE"],
          required: true,
        },
        allocated: {
          type: Number,
          required: true,
          default: 0,
        },
        used: {
          type: Number,
          required: true,
          default: 0,
        },
        remaining: {
          type: Number,
          required: true,
          default: 0,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

export const LeaveBalance = mongoose.model("LeaveBalance", leaveBalanceSchema);
