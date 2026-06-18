import { ActionCategory } from "@prisma/client";
import { ActionType } from "./action-types";

export type RegistryEntry = {
  type: ActionType | string;
  name: string;
  category: ActionCategory;
  description: string;
  defaultConfig: Record<string, any>;
  requiredConfigFields: string[];
  outputKeys: string[];
  canRunIn: ("server" | "agent")[];
  riskLevel: "low" | "medium" | "high";
};

export const actionRegistry: RegistryEntry[] = [
  {
    type: "start.manual",
    name: "Início manual",
    category: "START",
    description: "Ponto inicial de execução manual do robô.",
    defaultConfig: {},
    requiredConfigFields: [],
    outputKeys: [],
    canRunIn: ["server", "agent"],
    riskLevel: "low",
  },
  {
    type: "control.wait",
    name: "Aguardar",
    category: "CONTROL",
    description: "Aguarda uma quantidade de tempo antes de continuar.",
    defaultConfig: {
      milliseconds: 1000,
    },
    requiredConfigFields: ["milliseconds"],
    outputKeys: [],
    canRunIn: ["server", "agent"],
    riskLevel: "low",
  },
  {
    type: "keyboard.shortcut",
    name: "Pressionar teclas de atalho",
    category: "DESKTOP",
    description: "Executa uma combinação ou sequência de teclas no agent.",
    defaultConfig: {
      keys: ["CTRL", "ALT", "G"],
      mode: "combination",
      intervalMs: 100,
    },
    requiredConfigFields: ["keys", "mode"],
    outputKeys: [],
    canRunIn: ["agent"],
    riskLevel: "medium",
  },
  {
    type: "window.focus",
    name: "Focar janela",
    category: "DESKTOP",
    description: "Traz uma janela específica para primeiro plano.",
    defaultConfig: {
      windowTitle: "",
      matchMode: "contains",
    },
    requiredConfigFields: ["windowTitle"],
    outputKeys: ["windowFound"],
    canRunIn: ["agent"],
    riskLevel: "medium",
  },
  {
    type: "window.maximize",
    name: "Maximizar janela",
    category: "DESKTOP",
    description: "Maximiza a janela focada atualmente.",
    defaultConfig: {},
    requiredConfigFields: [],
    outputKeys: [],
    canRunIn: ["agent"],
    riskLevel: "medium",
  },
  {
    type: "browser.open",
    name: "Abrir navegador",
    category: "BROWSER",
    description: "Abre uma URL no navegador.",
    defaultConfig: {
      url: "",
      browser: "chromium",
    },
    requiredConfigFields: ["url"],
    outputKeys: ["pageId"],
    canRunIn: ["agent"],
    riskLevel: "medium",
  },
  {
    type: "file.export",
    name: "Exportar arquivo",
    category: "FILE",
    description: "Salva ou exporta um arquivo gerado pelo fluxo.",
    defaultConfig: {
      format: "pdf",
      path: "",
    },
    requiredConfigFields: ["path"],
    outputKeys: ["filePath"],
    canRunIn: ["agent", "server"],
    riskLevel: "low",
  },
];
