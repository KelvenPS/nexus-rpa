import { AgentsService } from "../services/agents.service";
import { heartbeatSchema } from "../schemas/agents.schema";
export const agentRoutes = async (fastify) => {
    // Proteger todas as rotas de agents
    fastify.addHook("preHandler", fastify.authenticate);
    fastify.get("/", async () => {
        return AgentsService.listAgents();
    });
    fastify.get("/:id", async (request, reply) => {
        const { id } = request.params;
        try {
            return await AgentsService.getAgentById(id);
        }
        catch (e) {
            return reply.status(404).send({ error: e.message });
        }
    });
    fastify.post("/heartbeat", async (request, reply) => {
        const parseResult = heartbeatSchema.safeParse(request.body);
        if (!parseResult.success) {
            return reply.status(400).send({
                error: "Dados de heartbeat inválidos.",
                details: parseResult.error.errors.map((e) => e.message),
            });
        }
        const heartbeatData = {
            name: parseResult.data.name,
            hostname: parseResult.data.hostname,
        };
        if (parseResult.data.version !== undefined)
            heartbeatData.version = parseResult.data.version;
        if (parseResult.data.os !== undefined)
            heartbeatData.os = parseResult.data.os;
        if (parseResult.data.arch !== undefined)
            heartbeatData.arch = parseResult.data.arch;
        if (parseResult.data.cpuUsage !== undefined)
            heartbeatData.cpuUsage = parseResult.data.cpuUsage;
        if (parseResult.data.memoryUsage !== undefined)
            heartbeatData.memoryUsage = parseResult.data.memoryUsage;
        if (parseResult.data.totalMemoryMb !== undefined)
            heartbeatData.totalMemoryMb = parseResult.data.totalMemoryMb;
        if (parseResult.data.freeMemoryMb !== undefined)
            heartbeatData.freeMemoryMb = parseResult.data.freeMemoryMb;
        if (parseResult.data.capabilities !== undefined)
            heartbeatData.capabilities = parseResult.data.capabilities;
        try {
            const agent = await AgentsService.heartbeat(heartbeatData);
            return reply.send(agent);
        }
        catch (e) {
            return reply.status(400).send({ error: e.message });
        }
    });
};
//# sourceMappingURL=agents.routes.js.map