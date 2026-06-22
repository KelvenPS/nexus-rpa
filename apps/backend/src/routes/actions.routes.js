import { ActionsService } from "../services/actions.service";
import { validateActionSchema } from "../schemas/actions.schema";
export const actionRoutes = async (fastify) => {
    // Proteger todas as rotas de ações
    fastify.addHook("preHandler", fastify.authenticate);
    fastify.get("/", async () => {
        return ActionsService.listActions();
    });
    fastify.get("/:type", async (request, reply) => {
        const { type } = request.params;
        try {
            return await ActionsService.getActionByType(type);
        }
        catch (e) {
            return reply.status(404).send({ error: e.message });
        }
    });
    fastify.post("/validate", async (request, reply) => {
        const parseResult = validateActionSchema.safeParse(request.body);
        if (!parseResult.success) {
            return reply.status(400).send({
                error: "Dados de validação inválidos.",
                details: parseResult.error.errors.map((e) => e.message),
            });
        }
        const { type, config } = parseResult.data;
        const result = ActionsService.validateAction(type, config);
        return reply.send(result);
    });
};
//# sourceMappingURL=actions.routes.js.map