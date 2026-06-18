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
  getRecentExecutions: async (robotId: string): Promise<Execution[]> => {
    return http.get<Execution[]>(`/executions/robot/${robotId}`);
  },
  triggerExecution: async (flowId: string, agentName: string = "SRV-RPA"): Promise<Execution> => {
    return http.post<Execution>(`/executions/flow/${flowId}`, { agentName });
  },
  getExecution: async (executionId: string): Promise<Execution & { logs: ExecutionLog[] }> => {
    return http.get<Execution & { logs: ExecutionLog[] }>(`/executions/${executionId}`);
  },
  getLogs: async (executionId: string): Promise<ExecutionLog[]> => {
    return http.get<ExecutionLog[]>(`/executions/${executionId}/logs`);
  }
};
