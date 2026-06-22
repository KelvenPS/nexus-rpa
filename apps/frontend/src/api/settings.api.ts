import { http } from "./http";

export interface AppSettings {
  orgName?: string;
  timezone?: string;
  simulationMode?: boolean;
  autoScreenshot?: boolean;
}

export const settingsApi = {
  get: () => http.get<AppSettings>("/settings"),
  update: (data: AppSettings) => http.put<AppSettings>("/settings", data),
};
