import { actionRegistry } from "./action-registry";

type ValidationResult = {
  valid: boolean;
  errors: string[];
};

export function validateActionConfig(actionType: string, config: any): ValidationResult {
  const actionDef = actionRegistry.find((a) => a.type === actionType);
  if (!actionDef) {
    return { valid: false, errors: [`Ação '${actionType}' não existe no catálogo.`] };
  }

  const errors: string[] = [];

  // 1. Validate required fields
  for (const field of actionDef.requiredConfigFields) {
    const val = config[field];
    if (val === undefined || val === null || val === "") {
      errors.push(`Campo obrigatório '${field}' está vazio.`);
    }
  }

  // 2. Type-specific validations
  switch (actionType) {
    case "control.wait":
      if (config.milliseconds !== undefined) {
        if (typeof config.milliseconds !== "number") {
          errors.push("milliseconds deve ser um número.");
        } else if (config.milliseconds < 100 || config.milliseconds > 300_000) {
          errors.push("milliseconds deve estar entre 100 e 300000.");
        }
      }
      break;

    case "keyboard.press":
      if (config.key !== undefined) {
        if (typeof config.key !== "string" || config.key.trim() === "") {
          errors.push("key deve ser uma string não vazia.");
        }
      }
      break;

    case "keyboard.shortcut":
      if (config.keys !== undefined) {
        if (!Array.isArray(config.keys) || config.keys.length === 0) {
          errors.push("keys deve ser um array com pelo menos uma tecla.");
        }
      }
      if (config.mode !== undefined) {
        if (config.mode !== "combination" && config.mode !== "sequence") {
          errors.push("mode deve ser 'combination' ou 'sequence'.");
        }
      }
      if (config.intervalMs !== undefined) {
        if (typeof config.intervalMs !== "number" || config.intervalMs < 0 || config.intervalMs > 5_000) {
          errors.push("intervalMs deve estar entre 0 e 5000.");
        }
      }
      break;

    case "keyboard.type":
      if (config.text !== undefined) {
        if (typeof config.text !== "string" || config.text.trim() === "") {
          errors.push("text deve ser uma string não vazia.");
        }
      }
      if (config.intervalMs !== undefined) {
        if (typeof config.intervalMs !== "number" || config.intervalMs < 0 || config.intervalMs > 1_000) {
          errors.push("intervalMs deve estar entre 0 e 1000.");
        }
      }
      break;

    case "mouse.click":
      if (config.x !== undefined && typeof config.x !== "number") {
        errors.push("x deve ser um número.");
      }
      if (config.y !== undefined && typeof config.y !== "number") {
        errors.push("y deve ser um número.");
      }
      if (config.button !== undefined && !["left", "right", "middle"].includes(config.button)) {
        errors.push("button deve ser 'left', 'right' ou 'middle'.");
      }
      if (config.clicks !== undefined) {
        if (typeof config.clicks !== "number" || config.clicks < 1 || config.clicks > 10) {
          errors.push("clicks deve estar entre 1 e 10.");
        }
      }
      break;

    case "window.focus":
      if (config.windowTitle !== undefined) {
        if (typeof config.windowTitle !== "string" || config.windowTitle.length < 2) {
          errors.push("windowTitle deve ter no mínimo 2 caracteres.");
        }
      }
      if (config.matchMode !== undefined) {
        if (!["exact", "contains", "startsWith"].includes(config.matchMode)) {
          errors.push("matchMode deve ser 'exact', 'contains' ou 'startsWith'.");
        }
      }
      break;

    case "window.maximize":
      if (config.windowTitle !== undefined && config.windowTitle !== "") {
        if (typeof config.windowTitle !== "string" || config.windowTitle.length < 2) {
          errors.push("windowTitle, se informado, deve ter no mínimo 2 caracteres.");
        }
      }
      break;

    case "browser.open":
      if (config.url !== undefined) {
        if (
          typeof config.url !== "string" ||
          (!config.url.startsWith("http://") && !config.url.startsWith("https://"))
        ) {
          errors.push("url deve começar com http:// ou https://");
        }
      }
      if (config.browser !== undefined) {
        if (!["chromium", "firefox", "webkit"].includes(config.browser)) {
          errors.push("browser deve ser 'chromium', 'firefox' ou 'webkit'.");
        }
      }
      if (config.headless !== undefined && typeof config.headless !== "boolean") {
        errors.push("headless deve ser boolean.");
      }
      break;

    case "screenshot.capture":
      if (config.mode !== undefined) {
        if (!["screen", "window", "browser"].includes(config.mode)) {
          errors.push("mode deve ser 'screen', 'window' ou 'browser'.");
        }
      }
      break;

    case "system.log":
      if (config.message !== undefined) {
        if (typeof config.message !== "string" || config.message.trim() === "") {
          errors.push("message deve ser uma string não vazia.");
        }
      }
      if (config.level !== undefined) {
        if (!["info", "warn", "error"].includes(config.level)) {
          errors.push("level deve ser 'info', 'warn' ou 'error'.");
        }
      }
      break;

    case "control.condition": {
      const validOps = ["equals", "notEquals", "contains", "isEmpty", "isNotEmpty", "greaterThan", "lessThan"];
      if (config.operator !== undefined && !validOps.includes(config.operator)) {
        errors.push(`operator deve ser um de: ${validOps.join(", ")}.`);
      }
      break;
    }

    case "data.setVariable":
      if (config.name !== undefined) {
        if (typeof config.name !== "string" || config.name.trim() === "") {
          errors.push("name deve ser uma string não vazia.");
        } else if (/\s/.test(config.name)) {
          errors.push("name não pode conter espaços.");
        }
      }
      break;

    case "file.export":
      if (config.format !== undefined) {
        if (!["pdf", "xlsx", "csv", "txt", "json"].includes(config.format)) {
          errors.push("format deve ser 'pdf', 'xlsx', 'csv', 'txt' ou 'json'.");
        }
      }
      break;
  }

  return { valid: errors.length === 0, errors };
}
