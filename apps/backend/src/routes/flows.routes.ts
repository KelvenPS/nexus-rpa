import type { FastifyPluginAsync } from "fastify";
import { FlowsService } from "../services/flows.service";
import { saveFlowSchema } from "../schemas/flows.schema";

export const flowRoutes: FastifyPluginAsync = async (fastify) => {
  // Proteger todas as rotas de fluxos
  fastify.addHook("preHandler", fastify.authenticate);

  // GET /robots/:robotId/flows
  fastify.get("/robots/:robotId/flows", async (request, reply) => {
    const { robotId } = request.params as { robotId: string };
    try {
      return await FlowsService.listFlowsByRobot(robotId);
    } catch (e: any) {
      return reply.status(404).send({ error: e.message });
    }
  });

  // POST /robots/:robotId/flows
  fastify.post("/robots/:robotId/flows", async (request, reply) => {
    const { robotId } = request.params as { robotId: string };
    const { name, version, nodesJson, edgesJson } = request.body as any;

    if (!name) {
      return reply.status(400).send({ error: "Nome do fluxo é obrigatório." });
    }

    const createData: any = { name };
    if (version !== undefined) createData.version = version;
    if (nodesJson !== undefined) createData.nodesJson = nodesJson;
    if (edgesJson !== undefined) createData.edgesJson = edgesJson;

    try {
      const flow = await FlowsService.createFlow(robotId, createData);
      return reply.status(201).send(flow);
    } catch (e: any) {
      return reply.status(400).send({ error: e.message });
    }
  });

  // GET /flows/:flowId
  fastify.get("/:flowId", async (request, reply) => {
    const { flowId } = request.params as { flowId: string };
    try {
      return await FlowsService.getFlowById(flowId);
    } catch (e: any) {
      return reply.status(404).send({ error: e.message });
    }
  });

  // PUT /flows/:flowId
  fastify.put("/:flowId", async (request, reply) => {
    const { flowId } = request.params as { flowId: string };
    
    const parseResult = saveFlowSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: "Dados de fluxo inválidos.",
        details: parseResult.error.errors.map((e) => e.message),
      });
    }

    const updateData: any = {};
    if (parseResult.data.name !== undefined) updateData.name = parseResult.data.name;
    if (parseResult.data.version !== undefined) updateData.version = parseResult.data.version;
    if (parseResult.data.nodesJson !== undefined) updateData.nodesJson = parseResult.data.nodesJson;
    if (parseResult.data.edgesJson !== undefined) updateData.edgesJson = parseResult.data.edgesJson;
    if (parseResult.data.status !== undefined) updateData.status = parseResult.data.status;

    try {
      const flow = await FlowsService.updateFlow(flowId, updateData);
      return reply.send(flow);
    } catch (e: any) {
      return reply.status(400).send({ error: e.message });
    }
  });

  // POST /flows/:flowId/publish
  fastify.post("/:flowId/publish", async (request, reply) => {
    const { flowId } = request.params as { flowId: string };
    try {
      const flow = await FlowsService.publishFlow(flowId);
      return reply.send(flow);
    } catch (e: any) {
      return reply.status(400).send({ error: e.message });
    }
  });
};
