import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import fp from "fastify-plugin";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";

export interface UserPayload {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "OPERATOR" | "VIEWER";
}

declare module "fastify" {
  interface FastifyRequest {
    user?: UserPayload;
  }
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

async function authPlugin(fastify: FastifyInstance) {
  const secret = process.env.JWT_SECRET || "change-me";

  fastify.decorate("authenticate", async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const authHeader = request.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return reply.status(401).send({ error: "Token não fornecido ou inválido." });
      }

      const token = authHeader.split(" ")[1];
      if (!token) {
        return reply.status(401).send({ error: "Token não fornecido ou inválido." });
      }
      const decoded = jwt.verify(token, secret as string) as unknown as UserPayload;

      // Verificar se usuário existe no banco
      const userExists = await prisma.user.findUnique({
        where: { id: decoded.id },
      });

      if (!userExists) {
        return reply.status(401).send({ error: "Usuário não encontrado." });
      }

      request.user = decoded;
    } catch (err) {
      return reply.status(401).send({ error: "Sessão expirada ou token inválido." });
    }
  });
}

export default fp(authPlugin);
export { authPlugin };
