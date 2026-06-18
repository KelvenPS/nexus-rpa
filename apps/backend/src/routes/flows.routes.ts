import type { FastifyPluginAsync } from "fastify";
import { prisma } from "../plugins/prisma";
import { validateActionConfig } from "../domain/actions/validators";

export const flowRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/robot/:robotId", async (request) => {
    const { robotId } = request.params as { robotId: string };
    const robot = await prisma.robot.findFirst({
      where: { OR: [{ id: robotId }, { slug: robotId }] }
    });
    if (!robot) return [];
    return prisma.flow.findMany({
      where: { robotId: robot.id },
      orderBy: { createdAt: 'desc' }
    });
  });

  fastify.get("/:flowId", async (request, reply) => {
    const { flowId } = request.params as { flowId: string };
    const flow = await prisma.flow.findUnique({ where: { id: flowId } });
    if (!flow) return reply.status(404).send({ error: "Flow not found" });
    return flow;
  });

  fastify.post("/robot/:robotId", async (request, reply) => {
    const { robotId } = request.params as { robotId: string };
    const { name, version, nodesJson, edgesJson } = request.body as any;
    const robot = await prisma.robot.findFirst({ where: { OR: [{ id: robotId }, { slug: robotId }] } });
    if (!robot) return reply.status(404).send({ error: "Robot not found" });

    const flow = await prisma.flow.create({
      data: { robotId: robot.id, name, version, nodesJson: nodesJson || [], edgesJson: edgesJson || [] }
    });
    return reply.status(201).send(flow);
  });

  fastify.put("/:flowId", async (request, reply) => {
    const { flowId } = request.params as { flowId: string };
    const { name, version, nodesJson, edgesJson, status } = request.body as any;

    const nodes = Array.isArray(nodesJson) ? nodesJson : [];
    
    // Validar nós
    for (const node of nodes) {
      if (!node.id || !node.type || !node.data?.actionType) {
        return reply.status(400).send({ error: `Nó inválido detectado. Falta id ou actionType.` });
      }
      const validation = validateActionConfig(node.data.actionType, node.data.config || {});
      if (!validation.valid) {
        return reply.status(400).send({ 
          error: `Erro de validação no nó '${node.data.title || node.id}' (${node.data.actionType})`,
          details: validation.errors 
        });
      }
    }

    try {
      const flow = await prisma.flow.update({
        where: { id: flowId },
        data: { name, version, nodesJson: nodes, edgesJson: edgesJson || [], status }
      });
      return flow;
    } catch (e) {
      return reply.status(404).send({ error: "Flow not found or update failed" });
    }
  });
};
