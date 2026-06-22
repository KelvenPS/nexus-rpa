import type { ActionContext, ActionResult } from "../executor/action-context.js";
import { logger } from "../system/logger.js";

export async function executeDataSetVariable(ctx: ActionContext): Promise<ActionResult> {
  const name = String(ctx.config.name ?? "").trim();
  const value = ctx.config.value;

  if (!name) {
    return { success: false, errorMessage: "'name' é obrigatório para definir uma variável." };
  }

  if (/\s/.test(name)) {
    return { success: false, errorMessage: "O nome da variável não pode conter espaços." };
  }

  // Set in the shared variables context (passed by reference)
  ctx.variables[name] = value;

  logger.info("data.setVariable", `${name} = ${JSON.stringify(value)}`);

  return {
    success: true,
    output: { name, set: true },
  };
}
