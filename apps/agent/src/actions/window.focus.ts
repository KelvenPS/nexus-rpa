import type { ActionContext, ActionResult } from "../executor/action-context.js";
import { logger } from "../system/logger.js";
import { runPythonAction } from "../executor/python-runner.js";

export async function executeWindowFocus(ctx: ActionContext): Promise<ActionResult> {
  const windowTitle = String(ctx.config.windowTitle ?? "").trim();
  const matchMode = String(ctx.config.matchMode ?? "contains");

  if (!windowTitle || windowTitle.length < 2) {
    return { success: false, errorMessage: "windowTitle é obrigatório e deve ter pelo menos 2 caracteres." };
  }

  logger.info("window.focus", `Buscando janela: "${windowTitle}" (modo: ${matchMode})`);

  const result = await runPythonAction("window.focus", { windowTitle, matchMode });
  if (!result.success) {
    logger.warn("window.focus", `Janela não encontrada: "${windowTitle}"`);
  }
  return result;
}
