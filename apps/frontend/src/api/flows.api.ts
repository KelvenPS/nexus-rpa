import { fetchApi } from "./http";
import type { Flow } from "../types/flow.types";

export const flowsApi = {
  getFlowsByRobotId: (robotId: string) => fetchApi<Flow[]>(`/flows/robot/${robotId}`),
  getFlowById: (flowId: string) => fetchApi<Flow>(`/flows/${flowId}`),
  updateFlow: (flowId: string, data: Partial<Flow>) => 
    fetchApi<Flow>(`/flows/${flowId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  createFlow: (robotId: string, data: Partial<Flow>) =>
    fetchApi<Flow>(`/flows/robot/${robotId}`, {
      method: "POST",
      body: JSON.stringify(data),
    })
};
