import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { config } from "./config.js";
import { logger } from "./system/logger.js";

const startedAt = Date.now();

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const json = JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(json);
}

function uptimeSeconds(): number {
  return Math.floor((Date.now() - startedAt) / 1000);
}

function memoryMb(): { used: number; total: number } {
  const mem = process.memoryUsage();
  return {
    used: Math.round(mem.rss / 1024 / 1024),
    total: Math.round((mem.heapTotal + mem.external) / 1024 / 1024),
  };
}

function handleRequest(req: IncomingMessage, res: ServerResponse): void {
  res.setHeader("Access-Control-Allow-Origin", "*");

  if (req.method === "GET" && req.url === "/health") {
    sendJson(res, 200, {
      status: "ok",
      name: config.agentName,
      hostname: config.agentHostname,
      version: config.agentVersion,
      uptime: uptimeSeconds(),
    });
  } else if (req.method === "GET" && req.url === "/metrics") {
    const mem = memoryMb();
    sendJson(res, 200, {
      uptime: uptimeSeconds(),
      memoryUsedMb: mem.used,
      memoryTotalMb: mem.total,
      pid: process.pid,
      platform: process.platform,
      nodeVersion: process.version,
    });
  } else {
    sendJson(res, 404, { error: "Not found" });
  }
}

export function startHealthServer(): void {
  const server = createServer(handleRequest);

  server.listen(config.agentLocalPort, "127.0.0.1", () => {
    logger.info("health", `Servidor local ativo em http://127.0.0.1:${config.agentLocalPort}`);
  });

  server.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE") {
      logger.warn("health", `Porta ${config.agentLocalPort} já está em uso. Servidor local não iniciado.`);
    } else {
      logger.error("health", `Erro no servidor local: ${err.message}`);
    }
  });
}
