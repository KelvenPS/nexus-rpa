import { config } from "./config.js";
import { fileLogger } from "./system/file-logger.js";
import { logger } from "./system/logger.js";
import { startHeartbeat } from "./heartbeat/heartbeat.service.js";
import { startExecutionLoop } from "./executor/execution-loop.js";
import { startHealthServer } from "./health-server.js";

function printBanner(): void {
  const lines = [
    "╔══════════════════════════════════════════╗",
    "║         NEXUS RPA — Agent Service        ║",
    "╚══════════════════════════════════════════╝",
  ];
  for (const line of lines) {
    console.log(line);
  }
  console.log();
  logger.info("init", `Agent Name   : ${config.agentName}`);
  logger.info("init", `Hostname     : ${config.agentHostname}`);
  logger.info("init", `Version      : ${config.agentVersion}`);
  logger.info("init", `API URL      : ${config.apiUrl}`);
  logger.info("init", `Heartbeat    : ${config.heartbeatIntervalMs}ms`);
  logger.info("init", `Poll interval: ${config.pollIntervalMs}ms`);
  console.log();
}

function handleShutdown(): void {
  process.on("SIGINT", () => {
    logger.info("init", "Encerrando Nexus Agent... (SIGINT)");
    process.exit(0);
  });

  process.on("SIGTERM", () => {
    logger.info("init", "Encerrando Nexus Agent... (SIGTERM)");
    process.exit(0);
  });

  process.on("uncaughtException", (err) => {
    logger.error("init", `Exceção não capturada: ${err.message}`);
    process.exit(1);
  });

  process.on("unhandledRejection", (reason) => {
    const msg = reason instanceof Error ? reason.message : String(reason);
    logger.error("init", `Promise rejeitada sem tratamento: ${msg}`);
  });
}

function main(): void {
  fileLogger.init(config.logFilePath);
  printBanner();
  handleShutdown();
  startHealthServer();
  startHeartbeat();
  startExecutionLoop();
  logger.info("init", "Nexus Agent pronto.");
}

main();
