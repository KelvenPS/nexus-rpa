import type { ActionContext, ActionResult } from "../executor/action-context.js";
import { logger } from "../system/logger.js";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { runPythonAction } from "../executor/python-runner.js";

export async function executeScreenshotCapture(ctx: ActionContext): Promise<ActionResult> {
  const mode = String(ctx.config.mode ?? "screen");
  const filename = String(ctx.config.filename ?? "");

  // For browser mode: use Playwright shared state or create headless browser
  if (mode === "browser") {
    return captureBrowser(ctx, filename);
  }

  // For screen/window: delegate to Python worker
  const pyResult = await runPythonAction("screenshot.capture", { mode, filename });
  if (pyResult.success) return pyResult;

  // Fallback: pure Node.js with Playwright headless (captures blank page as fallback)
  logger.warn("screenshot.capture", "Python indisponível. Usando Playwright como fallback.");
  return captureBrowser(ctx, filename);
}

async function captureBrowser(ctx: ActionContext, filename: string): Promise<ActionResult> {
  const dir = "screenshots";
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const actualFilename = filename || `screenshot-${ctx.executionId}-${ts}.png`;
  const fullPath = join(process.cwd(), dir, actualFilename);

  try {
    await mkdir(join(process.cwd(), dir), { recursive: true });

    let page = ctx.sharedState.page;
    let ownBrowser = false;

    if (!page) {
      logger.warn("screenshot.capture", "Nenhuma página ativa. Criando página headless.");
      if (!ctx.sharedState.browser) {
        ctx.sharedState.browser = await chromium.launch({ headless: true });
        ownBrowser = true;
      }
      page = await ctx.sharedState.browser.newPage();
      ctx.sharedState.page = page;
    }

    await page.screenshot({ path: fullPath, fullPage: true });
    logger.info("screenshot.capture", `Screenshot salvo: ${fullPath}`);

    return { success: true, output: { path: fullPath, filename: actualFilename } };
  } catch (err: any) {
    return { success: false, errorMessage: `Erro ao capturar screenshot: ${err.message}` };
  }
}
