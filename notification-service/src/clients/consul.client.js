import Consul from "consul";

import { config } from "../config/index.js";

class ServiceDiscovery {
  constructor(
    consulHost = config.DISCOVERY_SERVICE_HOST,
    consulPort = config.DISCOVERY_SERVICE_PORT,
  ) {
    this.consul = new Consul({
      host: consulHost,
      port: consulPort,
    });

    this.rrCounters = {};
  }

  async registerService({ name, id, address, port, tags = [] }) {
    const check = {
      http: `http://${address}:${port}/health`,
      interval: "10s",
      timeout: "5s",
      deregistercriticalserviceafter: "1m", // Auto-remove if dead for 1 minute
    };

    const serviceDetails = {
      name,
      id,
      address,
      port,
      tags,
      check,
    };

    try {
      await this.consul.agent.service.register(serviceDetails);
      console.log(`[Consul] Registered service: ${name} (${id})`);

      // Ensure we deregister gracefully when the Node process stops
      const deregister = async () => {
        console.log(`\n[Consul] Deregistering service: ${id}`);
        await this.consul.agent.service.deregister(id);
        process.exit();
      };

      process.on("SIGINT", deregister);
      process.on("SIGTERM", deregister);
    } catch (error) {
      console.error(`[Consul] Failed to register service ${name}:`, error);
      throw error;
    }
  }
}

export default new ServiceDiscovery();
