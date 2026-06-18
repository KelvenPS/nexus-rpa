import type { FastifyPluginAsync } from "fastify";
import { prisma } from "../plugins/prisma";

export const agentRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/", async () => {
    return prisma.agent.findMany({
      orderBy: { updatedAt: 'desc' }
    });
  });

  fastify.post("/heartbeat", async (request, reply) => {
    const { 
      name, hostname, version, os, arch, 
      cpuUsage, memoryUsage, totalMemoryMb, freeMemoryMb, 
      capabilities 
    } = request.body as any;

    const agent = await prisma.agent.upsert({
      where: { hostname },
      update: {
        name,
        lastHeartbeatAt: new Date(),
        status: "ONLINE",
        version, os, arch,
        cpuUsage, memoryUsage, totalMemoryMb, freeMemoryMb,
        capabilitiesJson: capabilities || []
      },
      create: {
        name,
        hostname,
        version, os, arch,
        cpuUsage, memoryUsage, totalMemoryMb, freeMemoryMb,
        status: "ONLINE",
        lastHeartbeatAt: new Date(),
        capabilitiesJson: capabilities || []
      }
    });

    return reply.send(agent);
  });
};
