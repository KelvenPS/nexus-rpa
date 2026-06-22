import type { ActionContext, ActionResult } from "../executor/action-context.js";

export async function executeControlWait(ctx: ActionContext): Promise<ActionResult> {
  const ms = Number(ctx.config.milliseconds ?? 1000);
  const clamped = Math.max(100, Math.min(ms, 300_000));

  await new Promise<void>((resolve) => setTimeout(resolve, clamped));

  return {
    success: true,
    output: { waited_ms: clamped },
  };
}
