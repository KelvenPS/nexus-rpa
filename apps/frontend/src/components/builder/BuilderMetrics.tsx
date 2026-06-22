import { Activity, Clock, Server } from "lucide-react";

interface BuilderMetricsProps {
  execution?: any;
}

export function BuilderMetrics({ execution }: BuilderMetricsProps) {
  const isRunning = execution?.status === "RUNNING";
  const isQueued = execution?.status === "QUEUED";
  const duration = execution?.durationMs
    ? `${(execution.durationMs / 1000).toFixed(1)}s`
    : isQueued
    ? "Na fila..."
    : isRunning
    ? "Executando..."
    : "-";

  const statusLabel = execution?.status || "NENHUMA";

  return (
    <div className="builder-metrics">
      <div className="metric-item">
        <Activity size={14} className="metric-icon" />
        <span className="metric-label">Última execução</span>
        <span className={`metric-value status-${(execution?.status || "none").toLowerCase()}`}>
          {statusLabel}
        </span>
      </div>

      <span className="metric-divider"></span>

      <div className="metric-item">
        <Clock size={14} className="metric-icon" />
        <span className="metric-label">Tempo total</span>
        <span className="metric-value">{duration}</span>
      </div>

      <span className="metric-divider"></span>

      <div className="metric-item">
        <Server size={14} className="metric-icon" />
        <span className="metric-label">Agent</span>
        <span className="metric-value">{execution?.agentName || "-"}</span>
      </div>
    </div>
  );
}
