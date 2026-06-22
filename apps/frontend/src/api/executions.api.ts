import { http } from "./http";

export interface Execution {
  id: string;
  robotId: string;
  flowId: string;
  status: "QUEUED" | "RUNNING" | "SUCCESS" | "ERROR" | "CANCELLED";
  agentId?: string;
  agentName?: string;
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
  errorMessage?: string;
  createdAt: string;
}

export interface ExecutionLog {
  id: string;
  executionId: string;
  nodeId?: string;
  nodeTitle?: string;
  actionType?: string;
  status: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  message: string;
  durationMs?: number;
  createdAt: string;
}

export const executionsApi = {
  listAll: async (params?: { robotId?: string; status?: string }): Promise<Execution[]> => {
    const query = new URLSearchParams();
    if (params?.robotId) query.set("robotId", params.robotId);
    if (params?.status) query.set("status", params.status);
    const qs = query.toString();
    return http.get<Execution[]>(`/executions${qs ? `?${qs}` : ""}`);
  },
  getRecentExecutions: async (robotId: string): Promise<Execution[]> => {
    return http.get<Execution[]>(`/executions/robots/${robotId}/executions`);
  },
  triggerExecution: async (
    flowId: string,
    agentName: string = "SRV-RPA",
    mode: "simulate" | "queue" = "simulate"
  ): Promise<Execution> => {
    return http.post<Execution>(`/executions/flows/${flowId}/executions`, { agentName, mode });
  },
  getExecution: async (executionId: string): Promise<Execution & { logs: ExecutionLog[] }> => {
    return http.get<Execution & { logs: ExecutionLog[] }>(`/executions/${executionId}`);
  },
  getLogs: async (executionId: string): Promise<ExecutionLog[]> => {
    return http.get<ExecutionLog[]>(`/executions/${executionId}/logs`);
  },
  cancelExecution: async (executionId: string): Promise<Execution> => {
    return http.post<Execution>(`/executions/${executionId}/cancel`);
  }
};
