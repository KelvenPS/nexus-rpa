import Fastify from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import dotenv from "dotenv";
import authPlugin from "./plugins/auth";
import agentAuthPlugin from "./plugins/agent-auth";
import { healthRoutes } from "./routes/health.routes";
import { authRoutes } from "./routes/auth.routes";
import { userRoutes } from "./routes/users.routes";
import { robotRoutes } from "./routes/robots.routes";
import { flowRoutes } from "./routes/flows.routes";
import { executionRoutes } from "./routes/executions.routes";
import { agentRoutes } from "./routes/agents.routes";
import { actionRoutes } from "./routes/actions.routes";
import { dashboardRoutes } from "./routes/dashboard.routes";
import { credentialRoutes } from "./routes/credentials.routes";
import { settingsRoutes } from "./routes/settings.routes";
import { agentInternalRoutes } from "./routes/agent.routes";
import { wsRoutes } from "./routes/ws.routes";

dotenv.config();

const app = Fastify({
  logger: true,
});

async function bootstrap() {
  // 1. Registra plugins globais
  await app.register(cors, {
    origin: true,
  });

  await app.register(websocket);

  // 2. Registra plugins de autenticação
  await app.register(authPlugin);
  await app.register(agentAuthPlugin);

  // 3. Registra rotas
  await app.register(healthRoutes, { prefix: "/health" });
  await app.register(authRoutes, { prefix: "/auth" });
  await app.register(userRoutes, { prefix: "/users" });
  await app.register(robotRoutes, { prefix: "/robots" });
  await app.register(flowRoutes, { prefix: "/flows" });
  await app.register(executionRoutes, { prefix: "/executions" });
  await app.register(agentRoutes, { prefix: "/agents" });
  await app.register(actionRoutes, { prefix: "/actions" });
  await app.register(dashboardRoutes, { prefix: "/dashboard" });
  await app.register(credentialRoutes, { prefix: "/credentials" });
  await app.register(settingsRoutes, { prefix: "/settings" });
  await app.register(agentInternalRoutes, { prefix: "/agent" });
  await app.register(wsRoutes, { prefix: "/ws" });

  const port = Number(process.env.PORT || 3333);
  const host = process.env.HOST || "0.0.0.0";

  await app.listen({ port, host });

  console.log(`Nexus RPA backend rodando em http://${host}:${port}`);
}

bootstrap().catch((error) => {
  app.log.error(error);
  process.exit(1);
});