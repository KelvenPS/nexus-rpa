import { findHandler } from "../actions/index.js";
import { backendClient } from "../api/backend-client.js";
import { logger } from "../system/logger.js";
import type { ActionContext, ActionResult } from "./action-context.js";

const DEFAULT_TIMEOUT_MS = 30_000;

// ── Helpers ───────────────────────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label: string
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Timeout (${timeoutMs}ms) ao executar: ${label}`)),
      timeoutMs
    );
    promise.then(
      (v) => { clearTimeout(timer); resolve(v); },
      (e) => { clearTimeout(timer); reject(e); }
    );
  });
}

async function captureErrorScreenshot(ctx: ActionContext): Promise<string | undefined> {
  try {
    const { executeScreenshotCapture } = await import("../actions/screenshot.capture.js");
    const ts = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `error-${ctx.executionId}-${ctx.nodeId}-${ts}.png`;
    const result = await executeScreenshotCapture({ ...ctx, config: { mode: "screen", filename } });
    if (result.success && result.output?.path) {
      return String(result.output.path);
    }
  } catch (e: any) {
    logger.warn("executor", `Não foi possível capturar screenshot de erro: ${e.message}`);
  }
  return undefined;
}

// ── Core executor ─────────────────────────────────────────────────────────────

export async function executeAction(ctx: ActionContext): Promise<ActionResult> {
  const handler = findHandler(ctx.actionType);
  const timeoutMs = ctx.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const retry = ctx.retry;
  const maxAttempts = retry?.enabled ? Math.max(1, retry.attempts) : 1;
  const onErrorStrategy = ctx.onError?.strategy ?? "stop";

  if (!handler) {
    const msg = `Ação '${ctx.actionType}' não suportada por este agent.`;
    logger.warn("executor", msg);
    await backendClient.addLog(ctx.executionId, {
      nodeId: ctx.nodeId,
      nodeTitle: ctx.nodeTitle,
      actionType: ctx.actionType,
      status: "WARNING",
      message: msg,
      durationMs: 0,
    });
    return { success: true, output: { skipped: true, reason: msg } };
  }

  // Log start
  await backendClient.addLog(ctx.executionId, {
    nodeId: ctx.nodeId,
    nodeTitle: ctx.nodeTitle,
    actionType: ctx.actionType,
    status: "INFO",
    message: `Iniciando: ${ctx.nodeTitle}`,
    inputJson: ctx.config,
  });

  let lastResult: ActionResult = { success: false, errorMessage: "Não executado." };
  const globalStart = Date.now();

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    // Log retry attempt (except first)
    if (attempt > 1) {
      const waitMs = retry?.intervalMs ?? 1000;
      await backendClient.addLog(ctx.executionId, {
        nodeId: ctx.nodeId,
        nodeTitle: ctx.nodeTitle,
        actionType: ctx.actionType,
        status: "WARNING",
        message: `Aguardando ${waitMs}ms antes da tentativa ${attempt}/${maxAttempts}...`,
      });
      await sleep(waitMs);
      await backendClient.addLog(ctx.executionId, {
        nodeId: ctx.nodeId,
        nodeTitle: ctx.nodeTitle,
        actionType: ctx.actionType,
        status: "INFO",
        message: `Tentativa ${attempt}/${maxAttempts}`,
      });
    }

    const attemptStart = Date.now();

    try {
      lastResult = await withTimeout(
        handler.execute(ctx),
        timeoutMs,
        `${ctx.nodeTitle} (${ctx.actionType})`
      );
    } catch (err: any) {
      lastResult = { success: false, errorMessage: err.message ?? "Erro inesperado." };
    }

    const durationMs = Date.now() - attemptStart;

    if (lastResult.success) {
      const totalMs = Date.now() - globalStart;
      logger.info("executor", `✓ ${ctx.nodeTitle} — ${totalMs}ms`);
      await backendClient.addLog(ctx.executionId, {
        nodeId: ctx.nodeId,
        nodeTitle: ctx.nodeTitle,
        actionType: ctx.actionType,
        status: "SUCCESS",
        message: maxAttempts > 1
          ? `Concluído na tentativa ${attempt}/${maxAttempts}`
          : "Ação concluída com sucesso.",
        inputJson: ctx.config,
        outputJson: lastResult.output,
        durationMs: totalMs,
      });
      return lastResult;
    }

    // Attempt failed
    logger.warn("executor", `✗ Tentativa ${attempt}/${maxAttempts} — ${lastResult.errorMessage}`);

    if (attempt < maxAttempts) {
      await backendClient.addLog(ctx.executionId, {
        nodeId: ctx.nodeId,
        nodeTitle: ctx.nodeTitle,
        actionType: ctx.actionType,
        status: "WARNING",
        message: `Tentativa ${attempt}/${maxAttempts} falhou: ${lastResult.errorMessage}`,
        durationMs,
      });
    }
  }

  // All attempts exhausted
  const totalMs = Date.now() - globalStart;
  logger.error("executor", `✗ ${ctx.nodeTitle} — ${lastResult.errorMessage}`);

  // Auto-screenshot on error
  let screenshotPath: string | undefined;
  if (ctx.settings?.autoScreenshotOnError) {
    screenshotPath = await captureErrorScreenshot(ctx);
    if (screenshotPath) {
      lastResult.screenshotPath = screenshotPath;
      logger.info("executor", `Screenshot de erro salvo: ${screenshotPath}`);
    }
  }

  await backendClient.addLog(ctx.executionId, {
    nodeId: ctx.nodeId,
    nodeTitle: ctx.nodeTitle,
    actionType: ctx.actionType,
    status: "ERROR",
    message: lastResult.errorMessage ?? "Ação falhou.",
    inputJson: ctx.config,
    outputJson: screenshotPath ? { screenshotPath } : undefined,
    durationMs: totalMs,
  });

  // Handle onError strategy
  if (onErrorStrategy === "continue") {
    logger.warn("executor", `onError=continue: ignorando falha em ${ctx.nodeTitle}`);
    return { ...lastResult, success: true };
  }

  // Default: "stop"
  return lastResult;
}
