import { http } from "./http";
import type { ActionCatalogEntry } from "../data/actionCatalog"; // Using existing type for now

export const actionsApi = {
  getActions: async (): Promise<ActionCatalogEntry[]> => {
    return http.get<ActionCatalogEntry[]>("/actions");
  },
  validateAction: async (type: string, config: any): Promise<{ valid: boolean; errors: string[] }> => {
    return http.post<{ valid: boolean; errors: string[] }>("/actions/validate", { type, config });
  }
};
