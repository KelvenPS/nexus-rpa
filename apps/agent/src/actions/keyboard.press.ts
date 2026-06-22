import type { ActionContext, ActionResult } from "../executor/action-context.js";
import { logger } from "../system/logger.js";

// Tenta usar @nut-tree/nut-js dinamicamente para não quebrar o agent se não estiver instalado
async function tryPressKey(key: string): Promise<boolean> {
  try {
    // @ts-ignore – optional dependency, falls back gracefully if not installed
    const { keyboard, Key } = await import("@nut-tree/nut-js") as any;
    const nutKey = Key[key.toUpperCase()];
    if (!nutKey) {
      logger.warn("keyboard.press", `Tecla '${key}' não encontrada no mapa de teclas nut-js`);
      return false;
    }
    await keyboard.pressKey(nutKey);
    await keyboard.releaseKey(nutKey);
    return true;
  } catch {
    return false;
  }
}

export async function executeKeyboardPress(ctx: ActionContext): Promise<ActionResult> {
  const key = String(ctx.config.key ?? "").toUpperCase();
  if (!key) {
    return { success: false, errorMessage: "Tecla não configurada." };
  }

  const ok = await tryPressKey(key);
  if (!ok) {
    logger.warn("keyboard.press", `[FALLBACK] Pressionar tecla '${key}' — biblioteca de teclado não disponível`);
  }

  return {
    success: true,
    output: { key, executed: ok, fallback: !ok },
  };
}
