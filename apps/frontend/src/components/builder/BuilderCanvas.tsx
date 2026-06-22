import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
  type OnNodesChange,
  type OnEdgesChange,
  type NodeTypes,
  type NodeMouseHandler,
} from "@xyflow/react";
import { Plus } from "lucide-react";
import { BuilderToolbar } from "./BuilderToolbar";
import { BuilderEmptyState } from "./BuilderEmptyState";
import type { RpaNodeData } from "../../types/flow.types";

type BuilderCanvasProps = {
  nodes: Node<RpaNodeData>[];
  edges: Edge[];
  nodeTypes: NodeTypes;
  onNodesChange: OnNodesChange<Node<RpaNodeData>>;
  onEdgesChange: OnEdgesChange;
  onNodeClick: NodeMouseHandler;
  onAddActionClick: () => void;
  hasSelection: boolean;
  isExecuting: boolean;
};

export function BuilderCanvas({
  nodes,
  edges,
  nodeTypes,
  onNodesChange,
  onEdgesChange,
  onNodeClick,
  onAddActionClick,
  hasSelection,
  isExecuting,
}: BuilderCanvasProps) {
  
  // Calculate dynamic status card stats
  const totalSteps = nodes.filter(n => n.data.actionType !== "start.manual").length;
  const completedSteps = nodes.filter(n => n.data.status === "success" && n.data.actionType !== "start.manual").length;
  const runningNode = nodes.find(n => n.data.status === "running");

  const showStatusCard = isExecuting && totalSteps > 0;

  return (
    <section className="builder-canvas premium-canvas">
      <BuilderToolbar onAddAction={onAddActionClick} />

      {/* Dynamic execution status card */}
      {showStatusCard && (
        <div className="canvas-status-card compact animate-fade-in">
          <div>
            <span className="status-dot running-dot"></span>
            <strong>
              {runningNode ? `Executando: ${runningNode.data.title}` : "Preparando execução..."}
            </strong>
          </div>
          <small>{completedSteps} de {totalSteps} etapas concluídas</small>
        </div>
      )}

      {/* React Flow Workspace */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        fitView
        defaultEdgeOptions={{
          type: "smoothstep",
          style: { strokeWidth: 2, stroke: "#3157d5" }, // Matching primary-blue edge color
        }}
      >
        <Background gap={24} size={2} color="rgba(49, 87, 213, 0.08)" />
        <Controls 
          style={{ 
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)', 
            borderRadius: '12px', 
            overflow: 'hidden', 
            border: '1px solid rgba(226, 232, 240, 0.8)',
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(8px)'
          }} 
        />
        <MiniMap 
          pannable 
          zoomable 
          style={{ 
            borderRadius: '16px', 
            overflow: 'hidden', 
            boxShadow: '0 12px 30px rgba(15, 23, 42, 0.08)', 
            border: '1px solid rgba(226, 232, 240, 0.8)',
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(8px)'
          }} 
        />
      </ReactFlow>

      {/* Central Empty State Card Overlay */}
      {(!hasSelection || nodes.length === 0) && (
        <div className="canvas-empty-overlay">
          <BuilderEmptyState 
            isEmptyCanvas={nodes.length === 0} 
            onActionClick={onAddActionClick} 
          />
        </div>
      )}

      {/* Floating Plus button on canvas */}
      {nodes.length > 0 && (
        <button
          className="canvas-add-action-btn"
          onClick={onAddActionClick}
          title="Adicionar nova ação ao fluxo"
        >
          <Plus size={16} />
          Adicionar ação
        </button>
      )}
    </section>
  );
}
