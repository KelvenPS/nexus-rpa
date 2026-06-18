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
import type { RpaNodeData } from "../../types/flow.types";

type BuilderCanvasProps = {
  nodes: Node<RpaNodeData>[];
  edges: Edge[];
  nodeTypes: NodeTypes;
  onNodesChange: OnNodesChange<Node<RpaNodeData>>;
  onEdgesChange: OnEdgesChange;
  onNodeClick: NodeMouseHandler;
  onAddActionClick: () => void;
};

export function BuilderCanvas({
  nodes,
  edges,
  nodeTypes,
  onNodesChange,
  onEdgesChange,
  onNodeClick,
  onAddActionClick,
}: BuilderCanvasProps) {
  return (
    <section className="builder-canvas premium-canvas">
      <BuilderToolbar onAddAction={onAddActionClick} />

      {nodes.length === 0 && (
        <div className="empty-canvas-overlay">
          <div className="empty-canvas-content">
            <h3>Nenhum fluxo criado ainda</h3>
            <p>Comece adicionando a primeira ação do robô.</p>
            <button className="btn-primary" onClick={onAddActionClick}>
              <Plus size={18} /> Adicionar primeira ação
            </button>
          </div>
        </div>
      )}

      <div className="canvas-status-card compact">
        <div>
          <span className="status-dot running"></span>
          <strong>Executando: Maximizar janela</strong>
        </div>
        <small>7 de 10 etapas concluídas</small>
      </div>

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
          style: { strokeWidth: 2, stroke: "#94a3b8" },
        }}
      >
        <Background gap={18} size={1} />
        <Controls />
        <MiniMap pannable zoomable />
      </ReactFlow>

      {/* Botão flutuante para adicionar ação */}
      <button
        className="canvas-add-action-btn"
        onClick={onAddActionClick}
        title="Adicionar nova ação ao fluxo"
      >
        <Plus size={16} />
        Adicionar ação
      </button>
    </section>
  );
}
