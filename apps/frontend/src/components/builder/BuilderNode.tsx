import { Handle, Position } from "@xyflow/react";
import {
  CheckCircle2,
  Clock3,
  Database,
  FileDown,
  Globe2,
  Keyboard,
  Play,
  Zap,
} from "lucide-react";
import type { RpaNodeData } from "../../data/mockFlow";

type BuilderNodeProps = {
  data: RpaNodeData;
  selected?: boolean;
};

const categoryIcon = {
  start: Play,
  browser: Globe2,
  control: Clock3,
  desktop: Keyboard,
  data: Database,
  file: FileDown,
};

const statusLabel = {
  success: "Concluído",
  running: "Executando",
  pending: "Pendente",
  error: "Erro",
};

export function BuilderNode({ data, selected }: BuilderNodeProps) {
  const Icon = categoryIcon[data.category] ?? Zap;

  return (
    <div
      className={[
        "rpa-node",
        `rpa-node-${data.category}`,
        `rpa-node-status-${data.status}`,
        selected ? "rpa-node-selected" : "",
      ].join(" ")}
    >
      <Handle type="target" position={Position.Left} className="rpa-handle" />

      <div className="rpa-node-top">
        <div className="rpa-node-icon">
          <Icon size={18} />
        </div>

        <div className="rpa-node-status">
          {data.status === "success" && <CheckCircle2 size={14} />}
          {data.status === "running" && <span className="running-dot" />}
          {data.status === "pending" && <span className="pending-dot" />}
          {statusLabel[data.status]}
        </div>
      </div>

      <div className="rpa-node-body">
        <strong>{data.title}</strong>
        <span>{data.subtitle}</span>
      </div>

      <div className="rpa-node-footer">
        <span>{data.category}</span>
        <span>{data.duration}</span>
      </div>

      <Handle type="source" position={Position.Right} className="rpa-handle" />
    </div>
  );
}