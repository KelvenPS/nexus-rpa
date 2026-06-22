import type { Browser, Page } from "playwright";

export interface RetryConfig {
  enabled: boolean;
  attempts: number;
  intervalMs: number;
}

export interface OnErrorConfig {
  strategy: "stop" | "continue" | "retry" | "go_to_node";
  targetNodeId?: string;
}

export interface AgentSettings {
  simulationMode?: boolean;
  autoScreenshotOnError?: boolean;
  timezone?: string;
}

export interface ActionContext {
  executionId: string;
  nodeId: string;
  nodeTitle: string;
  actionType: string;
  config: Record<string, unknown>;
  variables: Record<string, unknown>;
  sharedState: ExecutionSharedState;
  retry?: RetryConfig;
  timeoutMs?: number;
  onError?: OnErrorConfig;
  settings?: AgentSettings;
}

export interface ExecutionSharedState {
  browser?: Browser;
  page?: Page;
}

export interface ActionResult {
  success: boolean;
  output?: Record<string, unknown>;
  errorMessage?: string;
  screenshotPath?: string;
}
