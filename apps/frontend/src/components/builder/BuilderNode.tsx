import { Handle, Position } from "@xyflow/react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Database,
  FileDown,
  Globe2,
  Keyboard,
  Loader2,
  MousePointer2,
  Play,
  Terminal,
  Zap,
} from "lucide-react";
import type { RpaNodeData } from "../../types/flow.types";

type BuilderNodeProps = {
  data: RpaNodeData;
  selected?: boolean;
};

const categoryIcon: Record<string, React.ElementType> = {
  start: Play,
  browser: Globe2,
  control: Clock3,
  desktop: Keyboard,
  data: Database,
  file: FileDown,
  system: Terminal,
  mouse: MousePointer2,
};

export function BuilderNode({ data, selected }: BuilderNodeProps) {
  const Icon = categoryIcon[data.category] ?? Zap;

  const statusClass =
    data.status === "success"
      ? "rpa-node-success"
      : data.status === "running"
      ? "rpa-node-running"
      : data.status === "error"
      ? "rpa-node-error"
      : "";

  return (
    <div
      className={[
        "rpa-node",
        `rpa-node-${data.category}`,
        statusClass,
        data.validationError ? "rpa-node-invalid" : "",
        selected ? "rpa-node-selected" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Handle type="target" position={Position.Left} className="rpa-handle" />

      <div className="rpa-node-top">
        <div className="rpa-node-icon">
          <Icon size={18} />
        </div>

        <div className={`rpa-node-status rpa-status-${data.status}`}>
          {data.status === "success" && <CheckCircle2 size={13} />}
          {data.status === "running" && <Loader2 size={13} className="spin" />}
          {data.status === "error" && <AlertCircle size={13} />}
          {data.status === "pending" && <span className="pending-dot" />}
          <span>
            {data.status === "success"
              ? "Concluído"
              : data.status === "running"
              ? "Executando"
              : data.status === "error"
              ? "Erro"
              : "Pendente"}
          </span>
        </div>
      </div>

      <div className="rpa-node-body">
        <strong>{data.title}</strong>
        {data.subtitle && <span>{data.subtitle}</span>}
      </div>

      <div className="rpa-node-footer">
        <span>{data.category}</span>
        {data.duration && data.duration !== "aguardando" && <span>{data.duration}</span>}
        {data.validationError && (
          <span style={{ color: "#f59e0b", display: "flex", alignItems: "center", gap: 2, fontSize: 11 }}>
            <AlertTriangle size={11} /> Incompleto
          </span>
        )}
      </div>

      <Handle type="source" position={Position.Right} className="rpa-handle" />
    </div>
  );
}
