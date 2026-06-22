import { AuthService } from "../services/auth.service";
import { loginSchema } from "../schemas/auth.schema";
export const authRoutes = async (fastify) => {
    fastify.post("/login", async (request, reply) => {
        const parseResult = loginSchema.safeParse(request.body);
        if (!parseResult.success) {
            return reply.status(400).send({
                error: "Dados de login inválidos.",
                details: parseResult.error.errors.map((e) => e.message),
            });
        }
        try {
            const result = await AuthService.login(parseResult.data.email, parseResult.data.password);
            return reply.send(result);
        }
        catch (e) {
            return reply.status(401).send({ error: e.message });
        }
    });
    fastify.get("/me", { preHandler: [fastify.authenticate] }, async (request, reply) => {
        try {
            const user = await AuthService.getMe(request.user.id);
            return reply.send(user);
        }
        catch (e) {
            return reply.status(404).send({ error: e.message });
        }
    });
    fastify.post("/logout", { preHandler: [fastify.authenticate] }, async (request, reply) => {
        return reply.send({ success: true, message: "Logout efetuado com sucesso." });
    });
};
//# sourceMappingURL=auth.routes.js.map