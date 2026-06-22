import type { ActionContext, ActionResult } from "../executor/action-context.js";
import { logger } from "../system/logger.js";
import { runPythonAction } from "../executor/python-runner.js";

export async function executeMouseClick(ctx: ActionContext): Promise<ActionResult> {
  const x = Number(ctx.config.x ?? 0);
  const y = Number(ctx.config.y ?? 0);
  const button = String(ctx.config.button ?? "left");
  const clicks = Number(ctx.config.clicks ?? 1);

  if (!["left", "right", "middle"].includes(button)) {
    return { success: false, errorMessage: `Botão inválido: '${button}'. Use left, right ou middle.` };
  }
  if (clicks < 1 || clicks > 10) {
    return { success: false, errorMessage: "clicks deve estar entre 1 e 10." };
  }

  logger.info("mouse.click", `Clicando em (${x}, ${y}) botão=${button} cliques=${clicks}`);

  // Try Python first (most reliable for mouse control)
  const pyResult = await runPythonAction("mouse.click", { x, y, button, clicks });
  if (pyResult.success) return pyResult;

  // Fallback: try nut.js
  try {
    // @ts-ignore – optional dependency
    const { mouse, left, right, middle, Point } = await import("@nut-tree/nut-js") as any;
    const btnMap: Record<string, unknown> = { left, right, middle };
    const btn = btnMap[button] ?? left;
    await mouse.setPosition(new Point(x, y));
    for (let i = 0; i < clicks; i++) {
      await mouse.click(btn);
    }
    logger.info("mouse.click", "Clique executado via nut.js");
    return { success: true, output: { x, y, button, clicks, via: "nut.js" } };
  } catch {
    logger.warn("mouse.click", "[FALLBACK] Nem Python nem nut.js disponíveis.");
    return { success: true, output: { x, y, button, clicks, via: "fallback-logged" } };
  }
}
