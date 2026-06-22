import { http } from "./http";

export interface DashboardSummary {
  robotsTotal: number;
  robotsActive: number;
  executionsToday: number;
  successRate: number;
  averageDurationMs: number;
  agentsOnline: number;
}

export const dashboardApi = {
  getSummary: async (): Promise<DashboardSummary> => {
    return http.get<DashboardSummary>("/dashboard/summary");
  },
};
