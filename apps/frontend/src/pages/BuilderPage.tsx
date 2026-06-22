import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useEdgesState, useNodesState, type NodeMouseHandler, type Node } from "@xyflow/react";
import { useParams, useSearchParams } from "react-router-dom";
import "@xyflow/react/dist/style.css";

import { BuilderBottomPanel } from "../components/builder/BuilderBottomPanel";
import { BuilderInspector } from "../components/builder/BuilderInspector";
import { BuilderMetrics } from "../components/builder/BuilderMetrics";
import { BuilderNode } from "../components/builder/BuilderNode";
import { ActionLibraryModal } from "../components/builder/ActionLibraryModal";
import { BuilderHeader } from "../components/builder/BuilderHeader";
import { BuilderCanvas } from "../components/builder/BuilderCanvas";

import type { RpaNodeData, Flow } from "../types/flow.types";
import type { Robot } from "../types/robot.types";

import { robotsApi } from "../api/robots.api";
import { flowsApi } from "../api/flows.api";
import { executionsApi, type Execution, type ExecutionLog } from "../api/executions.api";
import { settingsApi } from "../api/settings.api";
import { useToast } from "../components/ui/Toast";
import { API_URL } from "../api/http";

const TERMINAL_STATUSES = new Set(["SUCCESS", "ERROR", "CANCELLED"]);
const POLL_INTERVAL_MS = 2000;

const REQUIRED_FIELDS: Record<string, string[]> = {
  "control.wait":       ["milliseconds"],
  "keyboard.press":     ["key"],
  "keyboard.shortcut":  ["keys", "mode"],
  "keyboard.type":      ["text"],
  "mouse.click":        ["x", "y"],
  "window.focus":       ["windowTitle"],
  "browser.open":       ["url"],
  "system.log":         ["message"],
  "data.setVariable":   ["name"],
  "control.condition":  ["left", "operator"],
};

function checkNodeValid(node: Node<RpaNodeData>): boolean {
  const required = REQUIRED_FIELDS[node.data.actionType] ?? [];
  const cfg = node.data.config ?? {};
  return !required.some((f) => {
    const v = cfg[f];
    return v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
  });
}

function applyValidation(nodes: Node<RpaNodeData>[]): Node<RpaNodeData>[] {
  return nodes.map((n) => ({
    ...n,
    data: { ...n.data, validationError: !checkNodeValid(n) },
  }));
}

export function BuilderPage() {
  const { robotId } = useParams<{ robotId: string }>();
  const [searchParams] = useSearchParams();
  const executionIdQuery = searchParams.get("executionId");

  const [nodes, setNodes, onNodesChange] = useNodesState<Node<RpaNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);

  const [robot, setRobot] = useState<Robot | null>(null);
  const [currentFlow, setCurrentFlow] = useState<Flow | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [simulationMode, setSimulationMode] = useState(true);

  const [isExecuting, setIsExecuting] = useState(false);
  const [currentExecution, setCurrentExecution] = useState<Execution | null>(null);
  const [executionLogs, setExecutionLogs] = useState<ExecutionLog[]>([]);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const toast = useToast();
  const nodeTypes = useMemo(() => ({ rpaAction: BuilderNode }), []);
  const selectedNode = nodes.find((node) => node.id === selectedNodeId);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  useEffect(() => {
    if (!robotId) return;

    async function loadData() {
      setIsLoading(true);
      try {
        const id = robotId as string;
        const [fetchedRobot, settings] = await Promise.all([
          robotsApi.getRobotById(id),
          settingsApi.get().catch(() => ({ simulationMode: true })),
        ]);
        setRobot(fetchedRobot);
        setSimulationMode(settings.simulationMode ?? true);

        const flows = await flowsApi.getFlowsByRobotId(id);
        let flow = flows.length > 0 ? flows[0] : null;

        if (!flow) {
          flow = await flowsApi.createFlow(id, {
            name: "Fluxo principal",
            version: "1.0.0",
            nodesJson: [],
            edgesJson: [],
          });
        }

        if (flow) {
          setCurrentFlow(flow);
          setNodes(applyValidation((flow.nodesJson as any) || []));
          setEdges((flow.edgesJson as any) || []);

          if (executionIdQuery) {
            try {
              const execDetails = await executionsApi.getExecution(executionIdQuery);
              setCurrentExecution(execDetails);
              setExecutionLogs(execDetails.logs);
            } catch (err) {
              console.error("Não foi possível carregar execução da query", err);
            }
          } else {
            const execs = await executionsApi.getRecentExecutions(id);
            if (execs.length > 0) {
              setCurrentExecution(execs[0]);
              const logs = await executionsApi.getLogs(execs[0].id);
              setExecutionLogs(logs);
            }
          }
        }
      } catch (e) {
        console.warn("Falha ao carregar dados do backend.", e);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [robotId, executionIdQuery, setNodes, setEdges]);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  // Apply node status updates from execution logs
  const applyNodeHighlights = useCallback(
    (logs: ExecutionLog[], executionFinished: boolean) => {
      setNodes((prev) =>
        prev.map((node) => {
          if (node.data.actionType === "start.manual") return node;

          // Find the latest log for this node
          const nodeLogs = logs.filter((l) => l.nodeId === node.id);
          if (nodeLogs.length === 0) {
            // Not yet touched: keep pending unless execution finished
            return executionFinished
              ? node
              : { ...node, data: { ...node.data, status: "pending" } };
          }

          const latestLog = nodeLogs[nodeLogs.length - 1];
          const newStatus =
            latestLog.status === "SUCCESS"
              ? "success"
              : latestLog.status === "ERROR"
              ? "error"
              : latestLog.status === "INFO"
              ? "running"
              : node.data.status;

          const durationMs = latestLog.durationMs;
          return {
            ...node,
            data: {
              ...node.data,
              status: newStatus as any,
              duration: durationMs ? `${durationMs}ms` : node.data.duration,
            },
          };
        })
      );
    },
    [setNodes]
  );

  const connectWs = useCallback(
    (executionId: string) => {
      if (wsRef.current) wsRef.current.close();

      const token = localStorage.getItem("nexus_token") ?? "";
      const wsBase = API_URL.replace(/^http/, "ws");
      const ws = new WebSocket(`${wsBase}/ws/executions/${executionId}?token=${token}`);
      wsRef.current = ws;

      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data) as { event: string; data: any };
          if (msg.event === "node.success" && msg.data.nodeId) {
            setNodes((prev) =>
              prev.map((n) =>
                n.id === msg.data.nodeId
                  ? { ...n, data: { ...n.data, status: "success" as const, duration: msg.data.durationMs ? `${msg.data.durationMs}ms` : n.data.duration } }
                  : n
              )
            );
          } else if (msg.event === "node.error" && msg.data.nodeId) {
            setNodes((prev) =>
              prev.map((n) =>
                n.id === msg.data.nodeId ? { ...n, data: { ...n.data, status: "error" as const } } : n
              )
            );
          } else if (msg.event === "node.log" && msg.data.nodeId) {
            setNodes((prev) =>
              prev.map((n) =>
                n.id === msg.data.nodeId ? { ...n, data: { ...n.data, status: "running" as const } } : n
              )
            );
          } else if (msg.event === "execution.finished") {
            stopPolling();
            setIsExecuting(false);
            const s = msg.data.status as string;
            if (s === "SUCCESS") toast.success("Execução concluída com sucesso!");
            else if (s === "ERROR") toast.error(`Execução falhou: ${msg.data.errorMessage ?? "erro desconhecido"}`);
            else toast.warning("Execução cancelada.");
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onerror = () => {
        wsRef.current = null;
      };
    },
    [setNodes, stopPolling, toast]
  );

  const startPolling = useCallback(
    (executionId: string) => {
      stopPolling();
      connectWs(executionId);

      pollingRef.current = setInterval(async () => {
        try {
          const [execDetails, logs] = await Promise.all([
            executionsApi.getExecution(executionId),
            executionsApi.getLogs(executionId),
          ]);

          const finished = TERMINAL_STATUSES.has(execDetails.status);
          setCurrentExecution(execDetails);
          setExecutionLogs(logs);
          applyNodeHighlights(logs, finished);

          if (finished) {
            stopPolling();
            setIsExecuting(false);

            if (execDetails.status === "SUCCESS") {
              toast.success("Execução concluída com sucesso!");
            } else if (execDetails.status === "ERROR") {
              toast.error(`Execução falhou: ${execDetails.errorMessage ?? "erro desconhecido"}`);
            } else {
              toast.warning("Execução cancelada.");
            }
          }
        } catch (err: any) {
          console.error("Erro no polling de execução:", err.message);
        }
      }, POLL_INTERVAL_MS);
    },
    [stopPolling, connectWs, toast, applyNodeHighlights]
  );

  const handleNodeClick: NodeMouseHandler = useCallback((_, node) => {
    setSelectedNodeId(node.id);
  }, []);

  const handleUpdateNode = useCallback(
    (nodeId: string, partialData: Partial<RpaNodeData>) => {
      setNodes((currentNodes) =>
        currentNodes.map((node) => {
          if (node.id !== nodeId) return node;
          const updated = { ...node, data: { ...node.data, ...partialData } };
          return { ...updated, data: { ...updated.data, validationError: !checkNodeValid(updated) } };
        })
      );
    },
    [setNodes]
  );

  const handleAddAction = useCallback(
    (action: any) => {
      const baseNode = selectedNode ?? nodes[nodes.length - 1];
      const newNodeId = `${action.type}-${Date.now()}`;
      const isFirst = nodes.length === 0;
      const category = (action.category || "system").toLowerCase();

      const newNode: Node<RpaNodeData> = {
        id: newNodeId,
        type: "rpaAction",
        position: {
          x: (baseNode?.position?.x ?? 0) + 260,
          y: baseNode?.position?.y ?? 180,
        },
        data: {
          title: action.title || action.name,
          subtitle: "",
          actionType: action.type || action.id,
          category,
          status: "pending",
          duration: "aguardando",
          config: { ...action.defaultConfig },
        },
      };

      const newEdge = baseNode
        ? {
            id: `edge-${baseNode.id}-${newNodeId}`,
            source: baseNode.id,
            target: newNodeId,
            type: "smoothstep",
          }
        : null;

      if (isFirst && action.type !== "start.manual") {
        const startNodeId = `start.manual-${Date.now()}`;
        const startNode: Node<RpaNodeData> = {
          id: startNodeId,
          type: "rpaAction",
          position: { x: 100, y: 180 },
          data: {
            title: "Início manual",
            subtitle: "",
            actionType: "start.manual",
            category: "start",
            status: "pending",
            duration: "aguardando",
            config: {},
          },
        };
        newNode.position = { x: 360, y: 180 };
        const startEdge = {
          id: `edge-${startNodeId}-${newNodeId}`,
          source: startNodeId,
          target: newNodeId,
          type: "smoothstep",
        };
        setNodes([startNode, newNode]);
        setEdges([startEdge]);
      } else {
        setNodes((current) => [...current, newNode]);
        if (newEdge) setEdges((current) => [...current, newEdge]);
      }

      setSelectedNodeId(newNodeId);
      setIsActionModalOpen(false);
    },
    [selectedNode, nodes, setNodes, setEdges]
  );

  const handleDuplicateNode = useCallback(
    (nodeId: string) => {
      const original = nodes.find((n) => n.id === nodeId);
      if (!original) return;
      const newId = `${original.data.actionType}-${Date.now()}`;
      const cloned: Node<RpaNodeData> = {
        ...original,
        id: newId,
        selected: false,
        position: { x: original.position.x + 40, y: original.position.y + 80 },
        data: { ...original.data, status: "pending", duration: "aguardando" },
      };
      setNodes((prev) => [...prev, cloned]);
      setSelectedNodeId(newId);
    },
    [nodes, setNodes]
  );

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      const incoming = edges.filter((e) => e.target === nodeId);
      const outgoing = edges.filter((e) => e.source === nodeId);

      // Bridge: reconnect single incoming → single outgoing
      const bridgeEdges =
        incoming.length === 1 && outgoing.length === 1
          ? [{
              id: `edge-${incoming[0].source}-${outgoing[0].target}`,
              source: incoming[0].source,
              target: outgoing[0].target,
              type: "smoothstep",
            }]
          : [];

      setNodes((prev) => prev.filter((n) => n.id !== nodeId));
      setEdges((prev) => [
        ...prev.filter((e) => e.source !== nodeId && e.target !== nodeId),
        ...bridgeEdges,
      ]);
      setSelectedNodeId(null);
    },
    [edges, setNodes, setEdges]
  );

  const handleSave = useCallback(async () => {
    if (!currentFlow) return;
    setIsSaving(true);
    try {
      await flowsApi.updateFlow(currentFlow.id, {
        nodesJson: nodes as any,
        edgesJson: edges as any,
      });
      toast.success("Fluxo salvo com sucesso!");
    } catch (e: any) {
      console.error("Erro ao salvar fluxo", e);
      toast.error("Falha ao salvar: " + (e.message || "Verifique as configurações dos nós."));
    } finally {
      setIsSaving(false);
    }
  }, [currentFlow, nodes, edges, toast]);

  const handleExecute = useCallback(async () => {
    if (!currentFlow) return;
    if (nodes.length === 0) {
      toast.warning("Não é possível executar um fluxo vazio.");
      return;
    }

    // Validate all nodes before executing
    const validated = applyValidation(nodes);
    const invalidCount = validated.filter((n) => n.data.validationError).length;
    if (invalidCount > 0) {
      setNodes(validated);
      toast.error(`${invalidCount} ação(ões) com campos obrigatórios não preenchidos.`);
      return;
    }

    stopPolling();
    setIsExecuting(true);
    setExecutionLogs([]);
    // Reset all node statuses to pending before new execution
    setNodes((prev) =>
      prev.map((n) => ({ ...n, data: { ...n.data, status: "pending" as const, duration: "aguardando" } }))
    );

    try {
      // Save before executing
      await flowsApi.updateFlow(currentFlow.id, { nodesJson: nodes as any, edgesJson: edges as any });

      if (simulationMode) {
        // Simulate: backend runs immediately and returns final status
        const execution = await executionsApi.triggerExecution(currentFlow.id, "SRV-RPA", "simulate");
        setCurrentExecution(execution);
        const logs = await executionsApi.getLogs(execution.id);
        setExecutionLogs(logs);
        applyNodeHighlights(logs, true);
        setIsExecuting(false);
        toast.success(`Simulação concluída: ${execution.status}`);
      } else {
        // Queue mode: create QUEUED execution, then poll for updates
        const execution = await executionsApi.triggerExecution(currentFlow.id, "SRV-RPA", "queue");
        setCurrentExecution(execution);
        toast.info("Execução enviada para a fila. Aguardando agent...");
        startPolling(execution.id);
      }
    } catch (e: any) {
      console.error("Erro na execução", e);
      toast.error("Erro na execução: " + (e.message || "Falha ao iniciar."));
      setIsExecuting(false);
    }
  }, [currentFlow, nodes, edges, simulationMode, startPolling, stopPolling, toast, applyNodeHighlights, setNodes]);

  if (isLoading) {
    return (
      <div style={{ padding: 40, color: "white", fontFamily: "Inter, sans-serif" }}>
        Carregando dados do robô...
      </div>
    );
  }

  return (
    <div className="builder-page builder-page-premium">
      <BuilderHeader
        robot={robot}
        onViewJson={() => console.log({ nodes, edges })}
        onSave={currentFlow ? handleSave : undefined}
        onExecute={handleExecute}
        isSaving={isSaving}
        isExecuting={isExecuting}
        simulationMode={simulationMode}
      />

      <BuilderMetrics execution={currentExecution} />

      <div className="builder-workspace">
        <BuilderCanvas
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          onAddActionClick={() => setIsActionModalOpen(true)}
          hasSelection={!!selectedNode}
          isExecuting={isExecuting}
        />

        {selectedNode && (
          <BuilderInspector
            selectedNode={selectedNode}
            onUpdateNode={handleUpdateNode}
            onDuplicate={handleDuplicateNode}
            onDelete={handleDeleteNode}
          />
        )}
      </div>

      <BuilderBottomPanel execution={currentExecution} logs={executionLogs} />

      <ActionLibraryModal
        isOpen={isActionModalOpen}
        onClose={() => setIsActionModalOpen(false)}
        onSelectAction={handleAddAction}
      />
    </div>
  );
}

export default BuilderPage;
