import AppError from "../utils/appError.js";
import discovery from "../clients/consul.client.js";

export const getServerInstance = async (service) => {
  const instance = await discovery.getNextAvailableInstance(service);

  if (!instance) {
    throw new AppError(
      "Service is currently unavailable.",
      503,
      "SERVICE_UNAVAILABLE",
    );
  }

  return `http://${instance.address}:${instance.port}`;
};
