import { ExecutionsService } from "../services/executions.service";
import { triggerExecutionSchema } from "../schemas/executions.schema";
export const executionRoutes = async (fastify) => {
    // Proteger todas as rotas de execuções
    fastify.addHook("preHandler", fastify.authenticate);
    // GET /robots/:robotId/executions
    fastify.get("/robots/:robotId/executions", async (request, reply) => {
        const { robotId } = request.params;
        try {
            return await ExecutionsService.listExecutionsByRobot(robotId);
        }
        catch (e) {
            return reply.status(404).send({ error: e.message });
        }
    });
    // POST /flows/:flowId/executions
    fastify.post("/flows/:flowId/executions", async (request, reply) => {
        const { flowId } = request.params;
        const parseResult = triggerExecutionSchema.safeParse(request.body);
        const agentName = parseResult.success && parseResult.data.agentName ? parseResult.data.agentName : "SRV-RPA";
        try {
            const execution = await ExecutionsService.triggerExecution(flowId, agentName);
            return reply.status(201).send(execution);
        }
        catch (e) {
            return reply.status(400).send({ error: e.message });
        }
    });
    // GET /executions/:executionId
    fastify.get("/:executionId", async (request, reply) => {
        const { executionId } = request.params;
        try {
            return await ExecutionsService.getExecutionById(executionId);
        }
        catch (e) {
            return reply.status(404).send({ error: e.message });
        }
    });
    // GET /executions/:executionId/logs
    fastify.get("/:executionId/logs", async (request, reply) => {
        const { executionId } = request.params;
        try {
            return await ExecutionsService.getExecutionLogs(executionId);
        }
        catch (e) {
            return reply.status(404).send({ error: e.message });
        }
    });
    // POST /executions/:executionId/cancel
    fastify.post("/:executionId/cancel", async (request, reply) => {
        const { executionId } = request.params;
        try {
            const execution = await ExecutionsService.cancelExecution(executionId);
            return reply.send(execution);
        }
        catch (e) {
            return reply.status(400).send({ error: e.message });
        }
    });
};
//# sourceMappingURL=executions.routes.js.map