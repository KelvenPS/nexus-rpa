import type { FastifyPluginAsync } from "fastify";
import { AgentExecutionService } from "../services/agent-execution.service";
import { AgentsService } from "../services/agents.service";
import { SettingsService } from "../services/settings.service";
import { wsBroadcaster } from "../ws/ws-broadcaster";
import { z } from "zod";

const SECRET_KEYS = new Set(["credentialValue", "password", "secret", "token", "apiKey"]);

function maskSecrets(obj: unknown): unknown {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return obj;
  const result: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (k.startsWith("_credential")) continue; // drop internal meta fields
    result[k] = SECRET_KEYS.has(k) || SECRET_KEYS.has(k.toLowerCase()) ? "***" : maskSecrets(v);
  }
  return result;
}

const agentHeartbeatSchema = z.object({
  name: z.string().min(1),
  hostname: z.string().min(1),
  version: z.string().optional(),
  os: z.string().optional(),
  arch: z.string().optional(),
  cpuUsage: z.number().optional(),
  memoryUsage: z.number().optional(),
  totalMemoryMb: z.number().optional(),
  freeMemoryMb: z.number().optional(),
  capabilities: z.array(z.string()).optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(["RUNNING", "SUCCESS", "ERROR", "CANCELLED"]),
  errorMessage: z.string().optional(),
});

const addLogSchema = z.object({
  nodeId: z.string().optional(),
  nodeTitle: z.string().optional(),
  actionType: z.string().optional(),
  status: z.enum(["INFO", "SUCCESS", "WARNING", "ERROR"]),
  message: z.string().min(1),
  inputJson: z.unknown().optional(),
  outputJson: z.unknown().optional(),
  durationMs: z.number().optional(),
});

const finishSchema = z.object({
  status: z.enum(["SUCCESS", "ERROR", "CANCELLED"]),
  errorMessage: z.string().optional(),
});

export const agentInternalRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.addHook("preHandler", fastify.authenticateAgent);

  // POST /agent/heartbeat (versão com auth de agent)
  fastify.post("/heartbeat", async (request, reply) => {
    const parsed = agentHeartbeatSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Dados de heartbeat inválidos.",
        details: parsed.error.errors.map((e) => e.message),
      });
    }

    const d = parsed.data;
    const hbData: Parameters<typeof AgentsService.heartbeat>[0] = {
      name: d.name,
      hostname: d.hostname,
    };
    if (d.version !== undefined) hbData.version = d.version;
    if (d.os !== undefined) hbData.os = d.os;
    if (d.arch !== undefined) hbData.arch = d.arch;
    if (d.cpuUsage !== undefined) hbData.cpuUsage = d.cpuUsage;
    if (d.memoryUsage !== undefined) hbData.memoryUsage = d.memoryUsage;
    if (d.totalMemoryMb !== undefined) hbData.totalMemoryMb = d.totalMemoryMb;
    if (d.freeMemoryMb !== undefined) hbData.freeMemoryMb = d.freeMemoryMb;
    if (d.capabilities !== undefined) hbData.capabilities = d.capabilities;

    try {
      const agent = await AgentsService.heartbeat(hbData);
      return reply.send(agent);
    } catch (e: any) {
      return reply.status(400).send({ error: e.message });
    }
  });

  // GET /agent/next-execution?hostname=local-dev
  fastify.get("/next-execution", async (request, reply) => {
    const { hostname } = request.query as { hostname?: string };
    if (!hostname) {
      return reply.status(400).send({ error: "hostname é obrigatório." });
    }
    try {
      const result = await AgentExecutionService.getNextExecution(hostname);
      return reply.send(result);
    } catch (e: any) {
      return reply.status(500).send({ error: e.message });
    }
  });

  // POST /agent/executions/:executionId/status
  fastify.post("/executions/:executionId/status", async (request, reply) => {
    const { executionId } = request.params as { executionId: string };
    const parsed = updateStatusSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Dados inválidos.", details: parsed.error.errors.map((e) => e.message) });
    }
    try {
      const d = parsed.data;
      const execution = await AgentExecutionService.updateStatus(
        executionId,
        d.status,
        d.errorMessage
      );
      return reply.send(execution);
    } catch (e: any) {
      return reply.status(404).send({ error: e.message });
    }
  });

  // POST /agent/executions/:executionId/logs
  fastify.post("/executions/:executionId/logs", async (request, reply) => {
    const { executionId } = request.params as { executionId: string };
    const parsed = addLogSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Dados inválidos.", details: parsed.error.errors.map((e) => e.message) });
    }
    try {
      const d = parsed.data;
      const logData: Parameters<typeof AgentExecutionService.addLog>[1] = {
        status: d.status,
        message: d.message,
      };
      if (d.nodeId !== undefined) logData.nodeId = d.nodeId;
      if (d.nodeTitle !== undefined) logData.nodeTitle = d.nodeTitle;
      if (d.actionType !== undefined) logData.actionType = d.actionType;
      if (d.inputJson !== undefined) logData.inputJson = maskSecrets(d.inputJson);
      if (d.outputJson !== undefined) logData.outputJson = maskSecrets(d.outputJson);
      if (d.durationMs !== undefined) logData.durationMs = d.durationMs;

      const log = await AgentExecutionService.addLog(executionId, logData);

      // Broadcast WS event
      const wsEvent =
        d.status === "SUCCESS" ? "node.success"
        : d.status === "ERROR" ? "node.error"
        : d.status === "WARNING" ? "node.warning"
        : "node.log";
      wsBroadcaster.broadcast(executionId, wsEvent, {
        nodeId: d.nodeId,
        nodeTitle: d.nodeTitle,
        actionType: d.actionType,
        message: d.message,
        durationMs: d.durationMs,
        status: d.status,
      });

      return reply.status(201).send(log);
    } catch (e: any) {
      return reply.status(500).send({ error: e.message });
    }
  });

  // GET /agent/settings
  fastify.get("/settings", async (_request, reply) => {
    try {
      const settings = await SettingsService.getAll();
      return reply.send(settings);
    } catch (e: any) {
      return reply.status(500).send({ error: e.message });
    }
  });

  // POST /agent/executions/:executionId/finish
  fastify.post("/executions/:executionId/finish", async (request, reply) => {
    const { executionId } = request.params as { executionId: string };
    const parsed = finishSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Dados inválidos.", details: parsed.error.errors.map((e) => e.message) });
    }
    try {
      const d = parsed.data;
      const execution = await AgentExecutionService.finishExecution(
        executionId,
        d.status,
        d.errorMessage
      );

      wsBroadcaster.broadcast(executionId, "execution.finished", {
        status: d.status,
        errorMessage: d.errorMessage,
      });

      return reply.send(execution);
    } catch (e: any) {
      return reply.status(404).send({ error: e.message });
    }
  });
};
