import { spawn } from "node:child_process";
import { logger } from "../system/logger.js";
import { config as agentConfig } from "../config.js";
import type { ActionResult } from "./action-context.js";

const PYTHON_TIMEOUT_MS = 30_000;

/**
 * Invokes the Python worker with the given action type and config.
 * Communicates via stdin/stdout as JSON.
 */
export async function runPythonAction(
  actionType: string,
  config: Record<string, unknown>
): Promise<ActionResult> {
  return new Promise((resolve) => {
    const payload = JSON.stringify({ actionType, config });

    const py = spawn(agentConfig.pythonPath, [agentConfig.pythonWorkerPath, payload], {
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";

    py.stdout.on("data", (chunk: Buffer) => (stdout += chunk.toString()));
    py.stderr.on("data", (chunk: Buffer) => (stderr += chunk.toString()));

    const timeout = setTimeout(() => {
      py.kill("SIGKILL");
      logger.error("python-runner", `Timeout (${PYTHON_TIMEOUT_MS}ms) ao executar ${actionType}`);
      resolve({ success: false, errorMessage: `Timeout na execução Python de '${actionType}'.` });
    }, PYTHON_TIMEOUT_MS);

    py.on("close", (code) => {
      clearTimeout(timeout);

      if (stderr.trim()) {
        logger.warn("python-runner", `stderr [${actionType}]: ${stderr.trim()}`);
      }

      try {
        const result: ActionResult = JSON.parse(stdout.trim());
        if (!result.success) {
          logger.warn("python-runner", `Falha em ${actionType}: ${result.errorMessage}`);
        }
        resolve(result);
      } catch {
        const msg = `Python retornou saída inválida (exit ${code}): ${stdout.slice(0, 200)}`;
        logger.error("python-runner", msg);
        resolve({ success: false, errorMessage: msg });
      }
    });

    py.on("error", (err) => {
      clearTimeout(timeout);
      const msg = `Falha ao iniciar Python: ${err.message}. Verifique se 'python' está no PATH.`;
      logger.error("python-runner", msg);
      resolve({ success: false, errorMessage: msg });
    });
  });
}
