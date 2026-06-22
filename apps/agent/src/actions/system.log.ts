import type { ActionContext, ActionResult } from "../executor/action-context.js";
import { logger } from "../system/logger.js";

export async function executeSystemLog(ctx: ActionContext): Promise<ActionResult> {
  const message = String(ctx.config.message ?? "").trim();
  const level = String(ctx.config.level ?? "info");

  if (!message) {
    return { success: false, errorMessage: "message é obrigatório." };
  }

  const logFn = level === "error" ? logger.error : level === "warn" ? logger.warn : logger.info;
  logFn("system.log", message);

  return { success: true, output: { message, level } };
}
