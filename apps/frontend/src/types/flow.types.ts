import type { Edge, Node } from "@xyflow/react";

export type RpaNodeStatus = "success" | "running" | "pending" | "error";

export type RpaNodeCategory =
  | "start"
  | "browser"
  | "control"
  | "desktop"
  | "data"
  | "file";

export type RpaActionType =
  | "start"
  | "browser.open"
  | "control.wait"
  | "keyboard.press"
  | "keyboard.shortcut"
  | "window.focus"
  | "window.maximize"
  | "data.query"
  | "file.export";

export type RpaNodeData = {
  title: string;
  subtitle: string;
  description?: string;
  category: RpaNodeCategory;
  actionType: RpaActionType;
  status: RpaNodeStatus;
  duration?: string;
  config?: Record<string, unknown>;
  retry?: {
    enabled: boolean;
    attempts: number;
    intervalMs: number;
  };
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
