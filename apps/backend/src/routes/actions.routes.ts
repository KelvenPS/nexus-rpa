import type { FastifyPluginAsync } from "fastify";
import { prisma } from "../plugins/prisma";
import { validateActionConfig } from "../domain/actions/validators";

export const actionRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/", async () => {
    return prisma.actionDefinition.findMany({
      where: { isEnabled: true },
      orderBy: { name: 'asc' }
    });
  });

  fastify.get("/:type", async (request, reply) => {
    const { type } = request.params as { type: string };
    const action = await prisma.actionDefinition.findUnique({ where: { type } });
    if (!action) return reply.status(404).send({ error: "Action not found" });
    return action;
  });

  fastify.post("/validate", async (request, reply) => {
    const { type, config } = request.body as any;
    const result = validateActionConfig(type, config);
    return reply.send(result);
  });
};
