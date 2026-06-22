import { Activity, Clock, Target } from "lucide-react";

interface BuilderKpisProps {
  execution?: any;
}

export function BuilderKpis({ execution }: BuilderKpisProps) {
  const isRunning = execution?.status === "RUNNING";
  const isQueued = execution?.status === "QUEUED";
  const duration = execution?.durationMs
    ? `${(execution.durationMs / 1000).toFixed(1)}s`
    : isQueued
    ? "Na fila..."
    : isRunning
    ? "Executando..."
    : "-";

  return (
    <div className="builder-kpis">
      <div className="kpi-card">
        <div className="kpi-icon"><Activity size={20} style={{ color: "#2563eb" }} /></div>
        <div className="kpi-info">
          <span className="kpi-label">Última Execução</span>
          <span className="kpi-value">{execution ? execution.status : "Nenhuma"}</span>
        </div>
      </div>
      
      <div className="kpi-card">
        <div className="kpi-icon"><Clock size={20} style={{ color: "#16a34a" }} /></div>
        <div className="kpi-info">
          <span className="kpi-label">Tempo Total</span>
          <span className="kpi-value">{duration}</span>
        </div>
      </div>

      <div className="kpi-card">
        <div className="kpi-icon"><Target size={20} style={{ color: "#a855f7" }} /></div>
        <div className="kpi-info">
          <span className="kpi-label">Agent</span>
          <span className="kpi-value">{execution?.agentName || "-"}</span>
        </div>
      </div>
    </div>
  );
}