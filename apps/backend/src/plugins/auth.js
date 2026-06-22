import fp from "fastify-plugin";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";
async function authPlugin(fastify) {
    const secret = process.env.JWT_SECRET || "change-me";
    fastify.decorate("authenticate", async (request, reply) => {
        try {
            const authHeader = request.headers.authorization;
            if (!authHeader || !authHeader.startsWith("Bearer ")) {
                return reply.status(401).send({ error: "Token não fornecido ou inválido." });
            }
            const token = authHeader.split(" ")[1];
            if (!token) {
                return reply.status(401).send({ error: "Token não fornecido ou inválido." });
            }
            const decoded = jwt.verify(token, secret);
            // Verificar se usuário existe no banco
            const userExists = await prisma.user.findUnique({
                where: { id: decoded.id },
            });
            if (!userExists) {
                return reply.status(401).send({ error: "Usuário não encontrado." });
            }
            request.user = decoded;
        }
        catch (err) {
            return reply.status(401).send({ error: "Sessão expirada ou token inválido." });
        }
    });
}
export default fp(authPlugin);
export { authPlugin };
//# sourceMappingURL=auth.js.map