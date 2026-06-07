import axios from "axios";

import { config } from "../config/index.js";
import { logger } from "../utils/logger.js";
import { getServerInstance } from "../helpers/serverInstace.helper.js";
import AppError from "../utils/appError.js";

export const getEmployee = async (correlationId, employeeId) => {
  try {
    logger.info({
      correlationId,
      message: `External Call Started: Employee Service`,
    });

    const empServiceURI = await getServerInstance("employee-service");
    // const empServiceURI = "http://localhost:3002";

    const response = await axios.get(
      `${empServiceURI}/api/v1/employee-service/me`,
      {
        headers: {
          "x-correlation-id": correlationId,
          "x-employee-code": employeeId,
          "x-user-role": "EMPLOYEE",
          "x-internal-secret": config.INTERNAL_SECRET,
        },
        timeout: 5000,
      },
    );

    logger.info({
      correlationId,
      message: `External Call Success: Employee Service`,
      statusCode: response.status,
    });

    return response.data.data;
  } catch (error) {
    const statusCode = error.response?.status;

    logger.error({
      correlationId,
      message: `External Call Failed: Employee Service - (${error.message})`,
      statusCode: error.response?.status,
    });

    if (
      statusCode === 400 ||
      statusCode === 401 ||
      statusCode === 403 ||
      statusCode === 404 ||
      statusCode === 500
    ) {
      throw new AppError(
        error.response?.data?.message || "Employee not found",
        statusCode,
        error.response?.data?.errorCode,
      );
    }

    throw error;
  }
};
