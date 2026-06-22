import type { ActionContext, ActionResult } from "../executor/action-context.js";
import { logger } from "../system/logger.js";
import { runPythonAction } from "../executor/python-runner.js";

export async function executeWindowMaximize(ctx: ActionContext): Promise<ActionResult> {
  const windowTitle = String(ctx.config.windowTitle ?? "").trim();

  logger.info(
    "window.maximize",
    windowTitle ? `Maximizando janela: "${windowTitle}"` : "Maximizando janela ativa"
  );

  return runPythonAction("window.maximize", { windowTitle: windowTitle || null });
}
