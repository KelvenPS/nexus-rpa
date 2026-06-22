import type { ActionContext, ActionResult } from "../executor/action-context.js";
import { logger } from "../system/logger.js";
import { chromium, firefox, webkit } from "playwright";

export async function executeBrowserOpen(ctx: ActionContext): Promise<ActionResult> {
  const url = String(ctx.config.url ?? "https://example.com");
  const browserType = String(ctx.config.browser ?? "chromium");

  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return { success: false, errorMessage: "URL inválida. Deve começar com http:// ou https://" };
  }

  const launchers: Record<string, typeof chromium> = { chromium, firefox, webkit };
  const launcher = launchers[browserType] ?? chromium;

  logger.info("browser.open", `Abrindo ${browserType} → ${url}`);

  try {
    // Fechar browser anterior se existir
    if (ctx.sharedState.browser) {
      await ctx.sharedState.browser.close().catch(() => undefined);
    }

    const browser = await launcher.launch({ headless: false });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });

    // Salva no estado compartilhado para ações seguintes (screenshot, etc.)
    ctx.sharedState.browser = browser;
    ctx.sharedState.page = page;

    const title = await page.title().catch(() => "");
    logger.info("browser.open", `Página carregada: "${title}"`);

    return {
      success: true,
      output: { url, browser: browserType, title },
    };
  } catch (err: any) {
    return { success: false, errorMessage: `Erro ao abrir navegador: ${err.message}` };
  }
}
