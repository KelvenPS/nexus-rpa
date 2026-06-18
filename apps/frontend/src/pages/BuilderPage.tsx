import { useCallback, useEffect, useMemo, useState } from "react";
import { useEdgesState, useNodesState, type NodeMouseHandler, type Node } from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { BuilderBottomPanel } from "../components/builder/BuilderBottomPanel";
import { BuilderInspector } from "../components/builder/BuilderInspector";
import { BuilderKpis } from "../components/builder/BuilderKpis";
import { BuilderNode } from "../components/builder/BuilderNode";
import { ActionLibraryModal } from "../components/builder/ActionLibraryModal";
import { BuilderHeader } from "../components/builder/BuilderHeader";
import { BuilderCanvas } from "../components/builder/BuilderCanvas";

import type { RpaNodeData, Flow } from "../types/flow.types";
import type { Robot } from "../types/robot.types";

import { robotsApi } from "../api/robots.api";
import { flowsApi } from "../api/flows.api";
import { executionsApi, type Execution, type ExecutionLog } from "../api/executions.api";

export function BuilderPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<RpaNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const [robot, setRobot] = useState<Robot | null>(null);
  const [currentFlow, setCurrentFlow] = useState<Flow | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Executions State
  const [isExecuting, setIsExecuting] = useState(false);
  const [currentExecution, setCurrentExecution] = useState<Execution | null>(null);
  const [executionLogs, setExecutionLogs] = useState<ExecutionLog[]>([]);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);

  const nodeTypes = useMemo(() => ({ rpaAction: BuilderNode }), []);
  const selectedNode = nodes.find((node) => node.id === selectedNodeId);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const robotId = "meu-primeiro-robo";
        
        const fetchedRobot = await robotsApi.getRobotById(robotId);
        setRobot(fetchedRobot);

        const flows = await flowsApi.getFlowsByRobotId(robotId);
        const flow = flows.length > 0 ? flows[0] : null;

        if (flow) {
          setCurrentFlow(flow);
          setNodes(flow.nodesJson || []);
          setEdges(flow.edgesJson || []);
          
          // Fetch executions
          const execs = await executionsApi.getRecentExecutions(robotId);
          if (execs.length > 0) {
            setCurrentExecution(execs[0]);
            const logs = await executionsApi.getLogs(execs[0].id);
            setExecutionLogs(logs);
          }
        }
      } catch (e) {
        console.warn("Falha ao carregar dados do backend.", e);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [setNodes, setEdges]);

  const handleNodeClick: NodeMouseHandler = useCallback((_, node) => {
    setSelectedNodeId(node.id);
  }, []);

  const handleUpdateNode = useCallback(
    (nodeId: string, partialData: Partial<RpaNodeData>) => {
      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          node.id === nodeId
            ? { ...node, data: { ...node.data, ...partialData } }
            : node
        )
      );
    },
    [setNodes]
  );

  const handleAddAction = useCallback(
    (action: any) => {
      const baseNode = selectedNode ?? nodes[nodes.length - 1];
      const newNodeId = `${action.type}-${Date.now()}`;

      // Regra: se o canvas estiver vazio e a acao nao for start.manual, forca adicionar
      const isFirst = nodes.length === 0;

      const newNode: Node<RpaNodeData> = {
        id: newNodeId,
        type: "rpaAction",
        position: {
          x: (baseNode?.position?.x ?? 0) + 260,
          y: baseNode?.position?.y ?? 180,
        },
        data: { 
          title: action.name,
          actionType: action.type,
          category: action.category,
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
        // Auto add start
        const startNodeId = `start.manual-${Date.now()}`;
        const startNode: Node<RpaNodeData> = {
          id: startNodeId,
          type: "rpaAction",
          position: { x: 100, y: 180 },
          data: { title: "Início manual", actionType: "start.manual", category: "START", config: {} }
        };
        newNode.position = { x: 360, y: 180 };
        const startEdge = { id: `edge-${startNodeId}-${newNodeId}`, source: startNodeId, target: newNodeId, type: "smoothstep" };
        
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

  const handleSave = useCallback(async () => {
    if (!currentFlow) return;
    setIsSaving(true);
    try {
      await flowsApi.updateFlow(currentFlow.id, {
        nodesJson: nodes as any,
        edgesJson: edges as any,
      });
      console.log("Fluxo salvo com sucesso no backend.");
      alert("Fluxo salvo com sucesso!");
    } catch (e: any) {
      console.error("Erro ao salvar fluxo", e);
      alert("Falha ao salvar: " + (e.response?.data?.error || e.message));
    } finally {
      setIsSaving(false);
    }
  }, [currentFlow, nodes, edges]);

  const handleExecute = useCallback(async () => {
    if (!currentFlow) return;
    if (nodes.length === 0) {
      alert("Não é possível executar um fluxo vazio.");
      return;
    }
    
    setIsExecuting(true);
    try {
      // 1. Salvar antes de executar
      await flowsApi.updateFlow(currentFlow.id, { nodesJson: nodes as any, edgesJson: edges as any });
      
      // 2. Chamar simulação de execução
      const execution = await executionsApi.triggerExecution(currentFlow.id, "SRV-RPA");
      setCurrentExecution(execution);
      
      // 3. Buscar logs reais gerados pela simulação
      const logs = await executionsApi.getLogs(execution.id);
      setExecutionLogs(logs);

    } catch (e: any) {
      console.error("Erro na execução", e);
      alert("Erro na execução: " + (e.response?.data?.error || e.message));
    } finally {
      setIsExecuting(false);
    }
  }, [currentFlow, nodes, edges]);

  if (isLoading) {
    return <div style={{ padding: 40, color: 'white' }}>Carregando dados do robô...</div>;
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
      />

      <BuilderKpis execution={currentExecution} />

      <div className="builder-workspace">
        <BuilderCanvas 
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          onAddActionClick={() => setIsActionModalOpen(true)}
        />

        <BuilderInspector
          selectedNode={selectedNode}
          onUpdateNode={handleUpdateNode}
        />
      </div>

      <BuilderBottomPanel 
        execution={currentExecution} 
        logs={executionLogs} 
      />

      <ActionLibraryModal
        isOpen={isActionModalOpen}
        onClose={() => setIsActionModalOpen(false)}
        onSelectAction={handleAddAction}
      />
    </div>
  );
}