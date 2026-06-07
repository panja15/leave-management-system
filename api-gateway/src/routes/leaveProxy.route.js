import { createProxyMiddleware } from "http-proxy-middleware";

import { config } from "../config/index.js";
import AppError from "../utils/appError.js";
import { logger } from "../utils/logger.js";
import discovery from "../clients/consul.client.js";

export const leavesProxy = createProxyMiddleware({
  // target: "http://localhost:3003",
  target: "http://0.0.0.0",
  router: async (req) => {
    const instance = await discovery.getNextAvailableInstance("leave-service");

    if (!instance) {
      logger.warn({
        correlationId: req.correlationId,
        message: "No healthy 'leave-service' service instances found.",
      });

      throw new AppError(
        "Service is currently unavailable",
        503,
        "SERVICE_UNAVAILABLE",
      );
    }

    logger.info({
      correlationId: req.correlationId,
      serviceName: "leave-service",
      targetHost: instance.address,
      targetPort: instance.port,
      message: "Service Discovery: Leave instance selected",
    });

    return `http://${instance.address}:${instance.port}`;
  },
  changeOrigin: true,
  pathRewrite: { "^": "/api/v1/leave-service" },
  on: {
    proxyReq: (proxyReq, req, res) => {
      logger.info({
        correlationId: req.correlationId,
        method: req.method,
        path: req.originalUrl,
        message:
          "Gateway forwarding request... Target service: employee-service",
      });

      proxyReq.setHeader("x-internal-secret", config.INTERNAL_SECRET);
      proxyReq.setHeader("x-correlation-id", req.correlationId);
      proxyReq.setHeader("x-employee-code", req.user.emp_code);
      proxyReq.setHeader("x-user-role", req.user.role);
    },
    error: (err, req, res) => {
      logger.error({
        message: `[Proxy Error]: ${err}`,
        statusCode: 502,
        correlationId: req.correlationId,
        method: req.method,
        path: req.originalUrl,
      });

      if (!res.headersSent) {
        res.status(502).json({
          success: false,
          message: `Gateway failed to reach the downstream service`,
          errorCode: "PROXY_CLUSTER_ERROR",
        });
      }
    },
  },
});
