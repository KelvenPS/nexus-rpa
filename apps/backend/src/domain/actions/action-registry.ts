import { ActionCategory } from "@prisma/client";
import type { ActionType } from "./action-types";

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
  // ── Start ─────────────────────────────────────────────────────────────────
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

  // ── Browser ───────────────────────────────────────────────────────────────
  {
    type: "browser.open",
    name: "Abrir navegador",
    category: "BROWSER",
    description: "Abre uma URL no navegador usando Playwright.",
    defaultConfig: { url: "", browser: "chromium", headless: false },
    requiredConfigFields: ["url"],
    outputKeys: ["url", "title", "browserSessionId"],
    canRunIn: ["agent"],
    riskLevel: "medium",
  },
  {
    type: "browser.click",
    name: "Clicar no navegador",
    category: "BROWSER",
    description: "Clica em um elemento HTML da página usando seletor CSS.",
    defaultConfig: { selector: "", clickType: "left" },
    requiredConfigFields: ["selector"],
    outputKeys: [],
    canRunIn: ["agent"],
    riskLevel: "medium",
  },
  {
    type: "browser.type",
    name: "Digitar no navegador",
    category: "BROWSER",
    description: "Digita um texto em um campo HTML usando seletor CSS.",
    defaultConfig: { selector: "", text: "", delayMs: 50 },
    requiredConfigFields: ["selector", "text"],
    outputKeys: [],
    canRunIn: ["agent"],
    riskLevel: "medium",
  },
  {
    type: "browser.waitForElement",
    name: "Aguardar elemento",
    category: "BROWSER",
    description: "Aguarda um elemento HTML aparecer na página.",
    defaultConfig: { selector: "", timeoutMs: 5000 },
    requiredConfigFields: ["selector"],
    outputKeys: [],
    canRunIn: ["agent"],
    riskLevel: "low",
  },

  // ── Control ───────────────────────────────────────────────────────────────
  {
    type: "control.wait",
    name: "Aguardar",
    category: "CONTROL",
    description: "Pausa a execução por um tempo fixo em milissegundos.",
    defaultConfig: { milliseconds: 1000 },
    requiredConfigFields: ["milliseconds"],
    outputKeys: [],
    canRunIn: ["server", "agent"],
    riskLevel: "low",
  },
  {
    type: "control.condition",
    name: "Condicional IF",
    category: "CONTROL",
    description: "Executa ramificação com base em uma condição lógica (true/false).",
    defaultConfig: { left: "", operator: "equals", right: "" },
    requiredConfigFields: ["left", "operator"],
    outputKeys: ["result", "left", "operator", "right"],
    canRunIn: ["server", "agent"],
    riskLevel: "low",
  },

  // ── Keyboard ──────────────────────────────────────────────────────────────
  {
    type: "keyboard.press",
    name: "Pressionar tecla",
    category: "DESKTOP",
    description: "Pressiona e solta uma tecla específica do teclado.",
    defaultConfig: { key: "ENTER" },
    requiredConfigFields: ["key"],
    outputKeys: [],
    canRunIn: ["agent"],
    riskLevel: "medium",
  },
  {
    type: "keyboard.shortcut",
    name: "Atalho de teclado",
    category: "DESKTOP",
    description: "Executa uma combinação ou sequência de teclas.",
    defaultConfig: { keys: ["CTRL", "ALT", "G"], mode: "combination", intervalMs: 100 },
    requiredConfigFields: ["keys", "mode"],
    outputKeys: [],
    canRunIn: ["agent"],
    riskLevel: "medium",
  },
  {
    type: "keyboard.type",
    name: "Digitar texto",
    category: "DESKTOP",
    description: "Digita um texto caractere a caractere no ambiente ativo.",
    defaultConfig: { text: "", intervalMs: 20 },
    requiredConfigFields: ["text"],
    outputKeys: [],
    canRunIn: ["agent"],
    riskLevel: "medium",
  },

  // ── Mouse ─────────────────────────────────────────────────────────────────
  {
    type: "mouse.click",
    name: "Clicar com o mouse",
    category: "DESKTOP",
    description: "Executa um clique do mouse em coordenadas absolutas da tela.",
    defaultConfig: { x: 0, y: 0, button: "left", clicks: 1 },
    requiredConfigFields: ["x", "y"],
    outputKeys: [],
    canRunIn: ["agent"],
    riskLevel: "medium",
  },

  // ── Window ────────────────────────────────────────────────────────────────
  {
    type: "window.focus",
    name: "Focar janela",
    category: "DESKTOP",
    description: "Traz uma janela para primeiro plano buscando pelo título.",
    defaultConfig: { windowTitle: "", matchMode: "contains" },
    requiredConfigFields: ["windowTitle"],
    outputKeys: ["windowFound"],
    canRunIn: ["agent"],
    riskLevel: "medium",
  },
  {
    type: "window.maximize",
    name: "Maximizar janela",
    category: "DESKTOP",
    description: "Maximiza a janela focada ou uma janela específica.",
    defaultConfig: { windowTitle: "" },
    requiredConfigFields: [],
    outputKeys: [],
    canRunIn: ["agent"],
    riskLevel: "low",
  },

  // ── Screenshot ────────────────────────────────────────────────────────────
  {
    type: "screenshot.capture",
    name: "Capturar tela",
    category: "DESKTOP",
    description: "Captura uma imagem da tela inteira ou janela ativa.",
    defaultConfig: { filename: "", mode: "screen" },
    requiredConfigFields: [],
    outputKeys: ["path", "filename"],
    canRunIn: ["agent"],
    riskLevel: "low",
  },

  // ── System ────────────────────────────────────────────────────────────────
  {
    type: "system.log",
    name: "Registrar log",
    category: "SYSTEM",
    description: "Registra uma mensagem de log na execução.",
    defaultConfig: { message: "", level: "info" },
    requiredConfigFields: ["message"],
    outputKeys: [],
    canRunIn: ["server", "agent"],
    riskLevel: "low",
  },

  // ── Data ──────────────────────────────────────────────────────────────────
  {
    type: "data.setVariable",
    name: "Definir variável",
    category: "DATA",
    description: "Guarda um valor em uma variável de fluxo.",
    defaultConfig: { name: "", value: "" },
    requiredConfigFields: ["name", "value"],
    outputKeys: [],
    canRunIn: ["server", "agent"],
    riskLevel: "low",
  },
  {
    type: "data.query",
    name: "Consulta SQL",
    category: "DATA",
    description: "Executa uma instrução SQL em um banco de dados.",
    defaultConfig: { connectionString: "", query: "" },
    requiredConfigFields: ["connectionString", "query"],
    outputKeys: ["queryResult"],
    canRunIn: ["server"],
    riskLevel: "high",
  },

  // ── File ──────────────────────────────────────────────────────────────────
  {
    type: "file.read",
    name: "Ler arquivo",
    category: "FILE",
    description: "Lê o conteúdo de um arquivo de texto no disco.",
    defaultConfig: { path: "", encoding: "utf-8" },
    requiredConfigFields: ["path"],
    outputKeys: ["fileContent"],
    canRunIn: ["agent", "server"],
    riskLevel: "medium",
  },
  {
    type: "file.write",
    name: "Escrever arquivo",
    category: "FILE",
    description: "Salva ou concatena conteúdo em um arquivo físico.",
    defaultConfig: { path: "", content: "", append: false },
    requiredConfigFields: ["path", "content"],
    outputKeys: [],
    canRunIn: ["agent", "server"],
    riskLevel: "high",
  },
  {
    type: "file.export",
    name: "Exportar arquivo",
    category: "FILE",
    description: "Salva ou exporta um arquivo gerado pelo fluxo.",
    defaultConfig: { format: "pdf", path: "" },
    requiredConfigFields: ["path"],
    outputKeys: ["filePath"],
    canRunIn: ["agent", "server"],
    riskLevel: "low",
  },

  // ── Email ─────────────────────────────────────────────────────────────────
  {
    type: "email.send",
    name: "Enviar e-mail",
    category: "EMAIL",
    description: "Envia um e-mail através de um servidor SMTP configurado.",
    defaultConfig: { to: "", subject: "", body: "" },
    requiredConfigFields: ["to", "subject"],
    outputKeys: ["emailSent"],
    canRunIn: ["server"],
    riskLevel: "low",
  },
];
