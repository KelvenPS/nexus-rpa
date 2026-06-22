import { http } from "./http";
import type { Flow } from "../types/flow.types";

export const flowsApi = {
  getFlowsByRobotId: async (robotId: string) => 
    http.get<Flow[]>(`/flows/robots/${robotId}/flows`),
  getFlowById: async (flowId: string) => 
    http.get<Flow>(`/flows/${flowId}`),
  updateFlow: async (flowId: string, data: Partial<Flow>) => 
    http.put<Flow>(`/flows/${flowId}`, data),
  createFlow: async (robotId: string, data: Partial<Flow>) =>
    http.post<Flow>(`/flows/robots/${robotId}/flows`, data),
  publishFlow: async (flowId: string) =>
    http.post<Flow>(`/flows/${flowId}/publish`),
};
