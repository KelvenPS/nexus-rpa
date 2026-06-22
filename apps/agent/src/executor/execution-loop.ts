import { config } from "../config.js";
import { backendClient, type ExecutionPayload } from "../api/backend-client.js";
import { logger } from "../system/logger.js";
import { executeAction } from "./action-executor.js";
import { interpolateConfig } from "./variable-interpolator.js";
import type { ActionContext, ExecutionSharedState, AgentSettings } from "./action-context.js";

// ── Edge map helpers ──────────────────────────────────────────────────────────

type EdgeEntry = { target: string; condition?: string };

function buildEdgeMap(edges: any[]): Map<string, EdgeEntry[]> {
  const map = new Map<string, EdgeEntry[]>();
  for (const edge of edges) {
    if (!map.has(edge.source)) map.set(edge.source, []);
    map.get(edge.source)!.push({
      target: edge.target,
      condition: edge.data?.condition ?? edge.label ?? undefined,
    });
  }
  return map;
}

function nextNodeId(
  sourceId: string,
  edgeMap: Map<string, EdgeEntry[]>,
  conditionResult?: boolean
): string | null {
  const outgoing = edgeMap.get(sourceId) ?? [];
  if (outgoing.length === 0) return null;

  if (conditionResult !== undefined) {
    // Try to match conditional edge (true/false)
    const label = String(conditionResult);
    const matched = outgoing.find((e) => e.condition === label);
    if (matched) return matched.target;
  }

  // Default: first edge
  return outgoing[0].target;
}

// ── Main execution ─────────────────────────────────────────────────────────────

async function processExecution(
  exec: ExecutionPayload,
  settings: AgentSettings
): Promise<void> {
  const { id: executionId, flow } = exec;
  const rawNodes: any[] = Array.isArray(flow.nodesJson) ? (flow.nodesJson as any[]) : [];
  const rawEdges: any[] = Array.isArray(flow.edgesJson) ? (flow.edgesJson as any[]) : [];

  logger.info("loop", `Iniciando execução ${executionId} — ${rawNodes.length} nó(s)`);

  await backendClient.addLog(executionId, {
    status: "INFO",
    message: `Execução iniciada — ${rawNodes.length} nó(s) pelo agent ${config.agentName}`,
  });

  // Build lookup structures
  const nodeMap = new Map<string, any>(rawNodes.map((n) => [n.id, n]));
  const edgeMap = buildEdgeMap(rawEdges);

  // Find entry node
  const startNode =
    rawNodes.find((n) => n.data?.actionType === "start.manual") ??
    [...rawNodes].sort((a, b) => (a.position?.x ?? 0) - (b.position?.x ?? 0))[0];

  if (!startNode) {
    await backendClient.finishExecution(executionId, "ERROR", "Fluxo não possui nó inicial.");
    return;
  }

  const sharedState: ExecutionSharedState = {};
  const variables: Record<string, unknown> = {
    dataExecucao: new Date().toISOString().split("T")[0],
    agentNome: config.agentName,
    executionId,
  };

  let hasError = false;
  let errorMsg = "";

  // Dynamic traversal
  let currentNodeId: string | null = startNode.id;
  const visited = new Set<string>();

  while (currentNodeId) {
    if (visited.has(currentNodeId)) {
      logger.warn("loop", `Loop detectado no nó ${currentNodeId}. Interrompendo.`);
      break;
    }
    visited.add(currentNodeId);

    const node = nodeMap.get(currentNodeId);
    if (!node) {
      logger.warn("loop", `Nó ${currentNodeId} não encontrado no mapa.`);
      break;
    }

    const actionType: string = node.data?.actionType ?? "unknown";

    // Skip start.manual trigger node
    if (actionType === "start.manual") {
      currentNodeId = nextNodeId(currentNodeId, edgeMap);
      continue;
    }

    // Build execution context — interpolate config values with current variables
    const rawConfig = (node.data?.config as Record<string, unknown>) ?? {};
    const interpolatedConfig = interpolateConfig(rawConfig, variables, actionType);

    const ctx: ActionContext = {
      executionId,
      nodeId: node.id,
      nodeTitle: node.data?.title ?? actionType,
      actionType,
      config: interpolatedConfig,
      variables,
      sharedState,
      retry: node.data?.retry,
      timeoutMs: node.data?.timeoutMs ?? undefined,
      onError: node.data?.onError,
      settings,
    };

    const result = await executeAction(ctx);

    // For data.setVariable: variables were mutated in-place by the action
    // (ActionContext.variables is passed by reference)

    // Handle conditional branching
    if (actionType === "control.condition") {
      const condResult = result.output?.result === true;
      currentNodeId = nextNodeId(currentNodeId, edgeMap, condResult);
      continue;
    }

    if (!result.success) {
      // onError=stop (already handled in executor for continue, so here always stop)
      hasError = true;
      errorMsg = result.errorMessage ?? "Erro desconhecido.";
      break;
    }

    // Store action output in variables for downstream use
    if (result.output && Object.keys(result.output).length > 0) {
      for (const [k, v] of Object.entries(result.output)) {
        variables[`${actionType.replace(".", "_")}_${k}`] = v;
      }
    }

    currentNodeId = nextNodeId(currentNodeId, edgeMap);
  }

  // Close browser if open
  if (sharedState.browser) {
    try {
      await sharedState.browser.close();
      logger.info("loop", "Browser fechado ao final da execução.");
    } catch {
      // ignore
    }
  }

  const finalStatus = hasError ? "ERROR" : "SUCCESS";
  await backendClient.finishExecution(executionId, finalStatus, hasError ? errorMsg : undefined);
  logger.info("loop", `Execução ${executionId} → ${finalStatus}`);
}

// ── Entry point ───────────────────────────────────────────────────────────────

export function startExecutionLoop(): void {
  logger.info("loop", `Polling a cada ${config.pollIntervalMs}ms → ${config.apiUrl}`);

  let isProcessing = false;

  setInterval(async () => {
    if (isProcessing) return;
    isProcessing = true;

    try {
      const [nextResult, settingsRaw] = await Promise.all([
        backendClient.getNextExecution(config.agentHostname),
        backendClient.getSettings().catch(() => ({} as Record<string, unknown>)),
      ]);

      if (!nextResult.data) return;

      const settings: AgentSettings = {
        simulationMode: Boolean(settingsRaw.simulationMode ?? false),
        autoScreenshotOnError: Boolean(settingsRaw.autoScreenshotOnError ?? false),
      };

      const robotName = nextResult.data.robot?.name ?? "";
      logger.info("loop", `Execução encontrada: ${nextResult.data.id} (${robotName})`);
      await processExecution(nextResult.data, settings);
    } catch (err: any) {
      logger.error("loop", `Erro no polling: ${err.message}`);
    } finally {
      isProcessing = false;
    }
  }, config.pollIntervalMs);
}
