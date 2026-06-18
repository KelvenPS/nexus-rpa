import Fastify from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import dotenv from "dotenv";
import { healthRoutes } from "./routes/health.routes";
import { robotRoutes } from "./routes/robots.routes";
import { flowRoutes } from "./routes/flows.routes";
import { executionRoutes } from "./routes/executions.routes";
import { agentRoutes } from "./routes/agents.routes";
import { actionRoutes } from "./routes/actions.routes";

dotenv.config();

const app = Fastify({
  logger: true,
});

async function bootstrap() {
  await app.register(cors, {
    origin: true,
  });

  await app.register(websocket);

  await app.register(healthRoutes, { prefix: "/health" });
  await app.register(robotRoutes, { prefix: "/robots" });
  await app.register(flowRoutes, { prefix: "/flows" });
  await app.register(executionRoutes, { prefix: "/executions" });
  await app.register(agentRoutes, { prefix: "/agents" });
  await app.register(actionRoutes, { prefix: "/actions" });

  const port = Number(process.env.PORT || 3333);
  const host = process.env.HOST || "0.0.0.0";

  await app.listen({ port, host });

  console.log(`Nexus RPA backend rodando em http://${host}:${port}`);
}

bootstrap().catch((error) => {
  app.log.error(error);
  process.exit(1);
});