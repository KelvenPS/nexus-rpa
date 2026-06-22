import type { FastifyPluginAsync } from "fastify";
import { ExecutionsService } from "../services/executions.service";
import { AgentExecutionService } from "../services/agent-execution.service";
import { triggerExecutionSchema } from "../schemas/executions.schema";

export const executionRoutes: FastifyPluginAsync = async (fastify) => {
  // Proteger todas as rotas de execuções
  fastify.addHook("preHandler", fastify.authenticate);

  // GET /executions (lista geral)
  fastify.get("/", async (request) => {
    const { robotId, status } = request.query as { robotId?: string; status?: string };
    const filters: { robotId?: string; status?: string } = {};
    if (robotId) filters.robotId = robotId;
    if (status) filters.status = status;
    return ExecutionsService.listAll(filters);
  });

  // GET /robots/:robotId/executions
  fastify.get("/robots/:robotId/executions", async (request, reply) => {
    const { robotId } = request.params as { robotId: string };
    try {
      return await ExecutionsService.listExecutionsByRobot(robotId);
    } catch (e: any) {
      return reply.status(404).send({ error: e.message });
    }
  });

  // POST /flows/:flowId/executions
  fastify.post("/flows/:flowId/executions", async (request, reply) => {
    const { flowId } = request.params as { flowId: string };
    
    const parseResult = triggerExecutionSchema.safeParse(request.body);
    const agentName = parseResult.success && parseResult.data.agentName ? parseResult.data.agentName : "SRV-RPA";
    const mode = parseResult.success ? parseResult.data.mode : "simulate";

    try {
      if (mode === "queue") {
        const execution = await AgentExecutionService.createQueued(flowId);
        return reply.status(201).send(execution);
      }
      const execution = await ExecutionsService.triggerExecution(flowId, agentName);
      return reply.status(201).send(execution);
    } catch (e: any) {
      return reply.status(400).send({ error: e.message });
    }
  });

  // GET /executions/:executionId
  fastify.get("/:executionId", async (request, reply) => {
    const { executionId } = request.params as { executionId: string };
    try {
      return await ExecutionsService.getExecutionById(executionId);
    } catch (e: any) {
      return reply.status(404).send({ error: e.message });
    }
  });

  // GET /executions/:executionId/logs
  fastify.get("/:executionId/logs", async (request, reply) => {
    const { executionId } = request.params as { executionId: string };
    try {
      return await ExecutionsService.getExecutionLogs(executionId);
    } catch (e: any) {
      return reply.status(404).send({ error: e.message });
    }
  });

  // POST /executions/:executionId/cancel
  fastify.post("/:executionId/cancel", async (request, reply) => {
    const { executionId } = request.params as { executionId: string };
    try {
      const execution = await ExecutionsService.cancelExecution(executionId);
      return reply.send(execution);
    } catch (e: any) {
      return reply.status(400).send({ error: e.message });
    }
  });
};
