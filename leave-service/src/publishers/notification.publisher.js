import { config } from "../config/index.js";
import { logger } from "../utils/logger.js";
import { getChannel } from "../services/rabbitmq.service.js";

export const publishNotification = async (routingKey, payload) => {
  const channel = getChannel();

  logger.info({
    correlationId: payload.correlationId,
    message: `RabbitMQ: Event Published to ${routingKey}`,
  });

  channel.publish(
    config.LEAVE_EXCHANGE_NAME,
    routingKey,
    Buffer.from(JSON.stringify(payload)),
    {
      persistent: true,
    },
  );
};
