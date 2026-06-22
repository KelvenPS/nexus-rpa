import { config } from "../config.js";
import { logger } from "../system/logger.js";

const BASE = config.apiUrl;
const TOKEN = config.agentToken;

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${TOKEN}`,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    let detail = text;
    try { detail = JSON.parse(text)?.error ?? text; } catch { /* empty */ }
    throw new Error(`[${method} ${path}] HTTP ${res.status}: ${detail}`);
  }

  if (res.status === 204) return {} as T;
  return res.json() as Promise<T>;
}

export const backendClient = {
  // Heartbeat
  heartbeat: (data: Record<string, unknown>) =>
    request<unknown>("POST", "/agent/heartbeat", data),

  // Execution polling
  getNextExecution: (hostname: string) =>
    request<{ data: ExecutionPayload | null }>("GET", `/agent/next-execution?hostname=${encodeURIComponent(hostname)}`),

  // Execution status
  updateStatus: (executionId: string, status: string, errorMessage?: string) =>
    request<unknown>("POST", `/agent/executions/${executionId}/status`, { status, errorMessage }),

  // Add log
  addLog: (executionId: string, log: LogPayload) =>
    request<unknown>("POST", `/agent/executions/${executionId}/logs`, log),

  // Finish execution
  finishExecution: (executionId: string, status: string, errorMessage?: string) =>
    request<unknown>("POST", `/agent/executions/${executionId}/finish`, { status, errorMessage }),

  // Settings
  getSettings: () =>
    request<Record<string, unknown>>("GET", "/agent/settings"),
};

export interface ExecutionPayload {
  id: string;
  robotId: string;
  flowId: string;
  status: string;
  agentName?: string;
  flow: {
    id: string;
    name: string;
    nodesJson: unknown;
    edgesJson: unknown;
  };
  robot: {
    id: string;
    name: string;
  };
}

export interface LogPayload {
  nodeId?: string;
  nodeTitle?: string;
  actionType?: string;
  status: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  message: string;
  inputJson?: unknown;
  outputJson?: unknown;
  durationMs?: number;
}

export { logger };
