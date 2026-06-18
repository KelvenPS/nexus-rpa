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

  // 1. Validar campos obrigatórios
  for (const field of actionDef.requiredConfigFields) {
    if (config[field] === undefined || config[field] === null || config[field] === "") {
      errors.push(`Campo obrigatório '${field}' está vazio.`);
    }
  }

  // 2. Validações específicas por tipo
  switch (actionType) {
    case "control.wait":
      if (typeof config.milliseconds !== "number") {
        errors.push("milliseconds deve ser um número.");
      } else if (config.milliseconds < 100 || config.milliseconds > 300000) {
        errors.push("milliseconds deve estar entre 100 e 300000.");
      }
      break;

    case "keyboard.shortcut":
      if (!Array.isArray(config.keys) || config.keys.length === 0) {
        errors.push("keys deve ser um array com pelo menos uma tecla.");
      }
      if (config.mode !== "combination" && config.mode !== "sequence") {
        errors.push("mode deve ser 'combination' ou 'sequence'.");
      }
      if (typeof config.intervalMs === "number" && (config.intervalMs < 0 || config.intervalMs > 5000)) {
        errors.push("intervalMs deve estar entre 0 e 5000.");
      }
      break;

    case "window.focus":
      if (typeof config.windowTitle === "string" && config.windowTitle.length < 2) {
        errors.push("windowTitle deve ter no mínimo 2 caracteres.");
      }
      if (!["exact", "contains", "startsWith"].includes(config.matchMode)) {
        errors.push("matchMode inválido.");
      }
      break;

    case "browser.open":
      if (typeof config.url === "string" && !(config.url.startsWith("http://") || config.url.startsWith("https://"))) {
        errors.push("url deve começar com http:// ou https://");
      }
      if (!["chromium", "firefox", "webkit"].includes(config.browser)) {
        errors.push("browser inválido.");
      }
      break;

    case "file.export":
      if (!["pdf", "xlsx", "csv", "txt", "json"].includes(config.format)) {
        errors.push("format inválido.");
      }
      break;
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
