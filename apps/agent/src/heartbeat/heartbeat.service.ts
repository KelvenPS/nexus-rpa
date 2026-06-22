import { config } from "../config.js";
import { backendClient } from "../api/backend-client.js";
import { getMachineInfo } from "../system/machine-info.js";
import { logger } from "../system/logger.js";

const CAPABILITIES = [
  "control.wait",
  "keyboard.press",
  "keyboard.shortcut",
  "keyboard.type",
  "browser.open",
  "screenshot.capture",
];

async function sendHeartbeat(): Promise<void> {
  try {
    const info = await getMachineInfo();

    await backendClient.heartbeat({
      name: config.agentName,
      hostname: config.agentHostname,
      version: config.agentVersion,
      os: info.os,
      arch: info.arch,
      cpuUsage: info.cpuUsage,
      memoryUsage: info.memoryUsage,
      totalMemoryMb: info.totalMemoryMb,
      freeMemoryMb: info.freeMemoryMb,
      capabilities: CAPABILITIES,
    });

    logger.info("heartbeat", `OK → backend ${config.apiUrl} | CPU ${info.cpuUsage}% | MEM ${info.memoryUsage}%`);
  } catch (err: any) {
    logger.warn("heartbeat", `Falha ao enviar heartbeat: ${err.message}`);
  }
}

export function startHeartbeat(): void {
  // Envia imediatamente na inicialização
  sendHeartbeat();

  setInterval(() => {
    sendHeartbeat();
  }, config.heartbeatIntervalMs);

  logger.info("heartbeat", `Iniciado a cada ${config.heartbeatIntervalMs}ms`);
}
