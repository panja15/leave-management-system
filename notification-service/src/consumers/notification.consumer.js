import { config } from "../config/index.js";
import { logger } from "../utils/logger.js";
import { getChannel } from "../services/rabbitmq.service.js";

export const startConsumer = async () => {
  const channel = getChannel();

  await channel.consume(
    config.QUEUE_NAME,

    (msg) => {
      if (!msg) return;

      const event = JSON.parse(msg.content.toString());

      logger.info({
        correlationId: event.correlationId,
        message: `RabbitMQ: Notification Received - ${JSON.stringify(event)}`,
      });

      channel.ack(msg);
    },
  );
};
