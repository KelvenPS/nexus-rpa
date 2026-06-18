import type { FastifyPluginAsync } from "fastify";
import { prisma } from "../plugins/prisma";

export const healthRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/", async () => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { status: "ok", db: "connected", timestamp: new Date().toISOString() };
    } catch (e) {
      return { status: "degraded", db: "disconnected", timestamp: new Date().toISOString() };
    }
  });
};