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

  // 1. Register a service and configure health checks
  async registerService({ name, id, address, port, tags = [] }) {
    const check = {
      http: `http://${address}:${port}/health`,
      interval: "10s",
      timeout: "5s",
      deregistercriticalserviceafter: "1m",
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

  // 2. Discover all currently healthy instances of a given service
  async discoverService(name) {
    try {
      const services = await this.consul.health.service({
        service: name,
        passing: true,
      });

      return services.map((entry) => ({
        id: entry.Service.ID,
        address: entry.Service.Address,
        port: entry.Service.Port,
      }));
    } catch (error) {
      console.error(`[Consul] Discovery failed for ${name}:`, error);
      return [];
    }
  }

  // 3. Get a single healthy instance (Round Robin Load Balancing)
  async getNextAvailableInstance(name) {
    const instances = await this.discoverService(name);

    if (instances.length === 0) {
      return null;
    }

    if (this.rrCounters[name] === undefined) {
      this.rrCounters[name] = 0;
    }

    const instance = instances[this.rrCounters[name] % instances.length];
    this.rrCounters[name]++;

    return instance;
  }
}

export default new ServiceDiscovery();
