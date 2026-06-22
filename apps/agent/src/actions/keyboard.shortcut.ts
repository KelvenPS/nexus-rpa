import type { ActionContext, ActionResult } from "../executor/action-context.js";
import { logger } from "../system/logger.js";

async function tryShortcut(keys: string[], mode: string, intervalMs: number): Promise<boolean> {
  try {
    // @ts-ignore – optional dependency, falls back gracefully if not installed
    const { keyboard, Key } = await import("@nut-tree/nut-js") as any;

    const nutKeys = keys.map((k) => Key[k.toUpperCase()]).filter(Boolean);
    if (nutKeys.length === 0) return false;

    if (mode === "combination") {
      await keyboard.pressKey(...nutKeys);
      await keyboard.releaseKey(...nutKeys);
    } else {
      for (const nutKey of nutKeys) {
        await keyboard.pressKey(nutKey);
        await keyboard.releaseKey(nutKey);
        if (intervalMs > 0) await new Promise<void>((r) => setTimeout(r, intervalMs));
      }
    }
    return true;
  } catch {
    return false;
  }
}

export async function executeKeyboardShortcut(ctx: ActionContext): Promise<ActionResult> {
  const keys = (ctx.config.keys as string[]) ?? [];
  const mode = String(ctx.config.mode ?? "combination");
  const intervalMs = Number(ctx.config.intervalMs ?? 100);

  if (keys.length === 0) {
    return { success: false, errorMessage: "Nenhuma tecla configurada." };
  }

  const ok = await tryShortcut(keys, mode, intervalMs);
  if (!ok) {
    logger.warn("keyboard.shortcut", `[FALLBACK] Atalho [${keys.join("+")}] — biblioteca de teclado não disponível`);
  }

  return {
    success: true,
    output: { keys, mode, executed: ok, fallback: !ok },
  };
}
