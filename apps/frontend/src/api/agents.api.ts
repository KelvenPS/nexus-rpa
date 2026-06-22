import { http } from "./http";

export interface Agent {
  id: string;
  name: string;
  hostname: string;
  status: "ONLINE" | "OFFLINE" | "BUSY";
  version?: string;
  os?: string;
  arch?: string;
  cpuUsage?: number;
  memoryUsage?: number;
  totalMemoryMb?: number;
  freeMemoryMb?: number;
  capabilitiesJson?: string[];
  lastHeartbeatAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const agentsApi = {
  getAgents: async (): Promise<Agent[]> => {
    return http.get<Agent[]>("/agents");
  },
  getAgentById: async (id: string): Promise<Agent> => {
    return http.get<Agent>(`/agents/${id}`);
  }
};
