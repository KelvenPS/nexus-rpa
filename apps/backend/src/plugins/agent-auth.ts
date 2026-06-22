import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import fp from "fastify-plugin";

declare module "fastify" {
  interface FastifyInstance {
    authenticateAgent: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

async function agentAuthPlugin(fastify: FastifyInstance) {
  const agentSecret = process.env.NEXUS_AGENT_SECRET || "dev-agent-token";

  fastify.decorate("authenticateAgent", async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return reply.status(401).send({ error: "Agent token não fornecido." });
    }
    const token = authHeader.split(" ")[1];
    if (token !== agentSecret) {
      return reply.status(401).send({ error: "Agent token inválido." });
    }
  });
}

export default fp(agentAuthPlugin);
export { agentAuthPlugin };
