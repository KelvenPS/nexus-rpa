import "dotenv/config";
import { join } from "node:path";

export const config = {
  apiUrl: process.env.NEXUS_API_URL ?? "http://localhost:3333",
  agentName: process.env.NEXUS_AGENT_NAME ?? "SRV-RPA",
  agentHostname: process.env.NEXUS_AGENT_HOSTNAME ?? "local-dev",
  agentVersion: process.env.NEXUS_AGENT_VERSION ?? "0.1.0",
  agentToken: process.env.NEXUS_AGENT_TOKEN ?? "dev-agent-token",
  heartbeatIntervalMs: Number(process.env.HEARTBEAT_INTERVAL_MS ?? 10_000),
  pollIntervalMs: Number(process.env.POLL_INTERVAL_MS ?? 3_000),
  pythonPath: process.env.PYTHON_PATH ?? "python",
  pythonWorkerPath: process.env.PYTHON_WORKER_PATH ?? join(process.cwd(), "python", "worker.py"),
  agentLocalPort: Number(process.env.AGENT_LOCAL_PORT ?? 7788),
  logFilePath: process.env.LOG_FILE_PATH ?? join(process.cwd(), "logs", "agent.log"),
} as const;
