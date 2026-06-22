import type { ActionContext, ActionResult } from "../executor/action-context.js";
import { logger } from "../system/logger.js";

async function tryType(text: string): Promise<boolean> {
  try {
    // @ts-ignore – optional dependency, falls back gracefully if not installed
    const { keyboard } = await import("@nut-tree/nut-js") as any;
    await keyboard.type(text);
    return true;
  } catch {
    return false;
  }
}

export async function executeKeyboardType(ctx: ActionContext): Promise<ActionResult> {
  const text = String(ctx.config.text ?? "");
  if (!text) {
    return { success: false, errorMessage: "Texto não configurado." };
  }

  const ok = await tryType(text);
  if (!ok) {
    logger.warn("keyboard.type", `[FALLBACK] Digitar "${text.substring(0, 30)}..." — biblioteca de teclado não disponível`);
  }

  return {
    success: true,
    output: { text_length: text.length, executed: ok, fallback: !ok },
  };
}
