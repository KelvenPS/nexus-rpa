import { http } from "./http";
import type { Robot } from "../types/robot.types";

export const robotsApi = {
  getRobots: async () => http.get<Robot[]>("/robots"),
  getRobotById: async (id: string) => http.get<Robot>(`/robots/${id}`),
  getRobotBySlug: async (slug: string) => http.get<Robot>(`/robots/slug/${slug}`),
  createRobot: async (data: { name: string; slug: string; description?: string; environment?: string }) => 
    http.post<Robot>("/robots", data),
  updateRobot: async (id: string, data: Partial<Robot>) => 
    http.put<Robot>(`/robots/${id}`, data),
  deleteRobot: async (id: string) => 
    http.delete<{ success: boolean }>(`/robots/${id}`),
};
