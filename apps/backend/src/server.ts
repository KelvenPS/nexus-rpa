import Fastify from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import dotenv from "dotenv";
import { healthRoutes } from "./routes/health.routes";
import { robotRoutes } from "./routes/robots.routes";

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

  const port = Number(process.env.PORT || 3333);
  const host = process.env.HOST || "0.0.0.0";

  await app.listen({ port, host });

  console.log(`Nexus RPA backend rodando em http://${host}:${port}`);
}

bootstrap().catch((error) => {
  app.log.error(error);
  process.exit(1);
});