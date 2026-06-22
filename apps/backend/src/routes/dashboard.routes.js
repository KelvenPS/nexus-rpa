import { DashboardService } from "../services/dashboard.service";
export const dashboardRoutes = async (fastify) => {
    // Proteger todas as rotas de dashboard
    fastify.addHook("preHandler", fastify.authenticate);
    fastify.get("/summary", async (request, reply) => {
        try {
            const summary = await DashboardService.getSummary();
            return reply.send(summary);
        }
        catch (e) {
            return reply.status(500).send({ error: e.message || "Erro interno do servidor." });
        }
    });
};
//# sourceMappingURL=dashboard.routes.js.map