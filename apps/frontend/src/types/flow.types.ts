import type { Edge, Node } from "@xyflow/react";

export type RpaNodeStatus = "success" | "running" | "pending" | "error";

export type RpaNodeCategory =
  | "start"
  | "browser"
  | "control"
  | "desktop"
  | "data"
  | "file"
  | "email"
  | "system"
  | string;

export type RpaActionType =
  | "start"
  | "start.manual"
  | "browser.open"
  | "browser.click"
  | "browser.type"
  | "browser.waitForElement"
  | "control.wait"
  | "control.condition"
  | "keyboard.press"
  | "keyboard.shortcut"
  | "keyboard.type"
  | "mouse.click"
  | "window.focus"
  | "window.maximize"
  | "screenshot.capture"
  | "data.setVariable"
  | "data.query"
  | "file.read"
  | "file.write"
  | "file.export"
  | "email.send"
  | string;

export type RpaNodeData = {
  title: string;
  subtitle: string;
  description?: string;
  category: RpaNodeCategory;
  actionType: RpaActionType;
  status: RpaNodeStatus;
  duration?: string;
  config?: Record<string, unknown>;
  validationError?: boolean;
  retry?: {
    enabled: boolean;
    attempts: number;
    intervalMs: number;
  };
  timeoutMs?: number;
  onError?: {
    strategy: "stop" | "continue" | "retry" | "go_to_node";
    targetNodeId?: string;
  };
};

export type Flow = {
  id: string;
  robotId: string;
  name: string;
  version: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  nodesJson: Node<RpaNodeData>[];
  edgesJson: Edge[];
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
};
