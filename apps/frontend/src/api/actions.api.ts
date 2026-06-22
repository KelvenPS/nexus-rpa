import { http } from "./http";

export interface ActionDefinition {
  id: string;
  type: string;
  name: string;
  description: string;
  category: "START" | "BROWSER" | "DESKTOP" | "CONTROL" | "DATA" | "FILE" | "EMAIL" | "SYSTEM";
  icon: string;
  defaultConfig: any;
  inputSchema?: any;
  outputSchema?: any;
  isEnabled: boolean;
}

export interface ActionCatalogEntry {
  id: string;
  type: string;
  name: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  defaultConfig: any;
}

const categoryMap: Record<string, string> = {
  START: "Controle de fluxo",
  BROWSER: "Navegador",
  DESKTOP: "Desktop",
  CONTROL: "Controle de fluxo",
  DATA: "Dados",
  FILE: "Arquivos",
  EMAIL: "Email",
  SYSTEM: "Funções",
};

export const actionsApi = {
  getActions: async (): Promise<ActionCatalogEntry[]> => {
    const rawActions = await http.get<ActionDefinition[]>("/actions");
    return rawActions.map((act) => ({
      id: act.type, // Map type to id for frontend compatibility
      type: act.type,
      name: act.name,
      title: act.name, // Map name to title
      description: act.description || "",
      category: categoryMap[act.category] || "Funções", // Map enum to user-friendly label
      icon: act.icon || "zap",
      defaultConfig: act.defaultConfig || {},
    }));
  },
  validateAction: async (type: string, config: any): Promise<{ valid: boolean; errors: string[] }> => {
    return http.post<{ valid: boolean; errors: string[] }>("/actions/validate", { type, config });
  }
};
