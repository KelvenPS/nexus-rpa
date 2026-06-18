import { fetchApi } from "./http";
import type { Robot } from "../types/robot.types";

export const robotsApi = {
  getRobots: () => fetchApi<Robot[]>("/robots"),
  getRobotById: (id: string) => fetchApi<Robot>(`/robots/${id}`),
};
