// consul-client.js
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

  // 2. Discover all currently healthy instances of a given service
  async discoverService(name) {
    try {
      const services = await this.consul.health.service({
        service: name,
        passing: true, // Crucial: Only return instances that pass health checks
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

    // Initialize counter for this specific service if it doesn't exist
    if (this.rrCounters[name] === undefined) {
      this.rrCounters[name] = 0;
    }

    // Pick the next instance in line
    const instance = instances[this.rrCounters[name] % instances.length];
    this.rrCounters[name]++;

    return instance;
  }
}

// Export as a singleton so the counter state is preserved across files
export default new ServiceDiscovery();
