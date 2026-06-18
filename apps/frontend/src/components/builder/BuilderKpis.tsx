import {
  Activity,
  Bot,
  CheckCircle2,
  Clock3,
  Monitor,
  TrendingUp,
} from "lucide-react";

const kpis = [
  {
    label: "Execuções hoje",
    value: "0",
    detail: "aguardando",
    icon: Activity,
  },
  {
    label: "Taxa de sucesso",
    value: "98.4%",
    detail: "+0.8%",
    icon: CheckCircle2,
  },
  {
    label: "Tempo médio",
    value: "01:42",
import { Activity, Clock, CheckCircle, Target } from "lucide-react";

interface BuilderKpisProps {
  execution?: any;
}

export function BuilderKpis({ execution }: BuilderKpisProps) {
  const isRunning = execution?.status === "RUNNING";
  const duration = execution?.durationMs ? `${(execution.durationMs / 1000).toFixed(1)}s` : "-";

  return (
    <div className="builder-kpis">
      <div className="kpi-card">
        <div className="kpi-icon"><Activity size={20} className="text-blue-400" /></div>
        <div className="kpi-info">
          <span className="kpi-label">Última Execução</span>
          <span className="kpi-value">{execution ? execution.status : "Nenhuma"}</span>
        </div>
      </div>
      
      <div className="kpi-card">
        <div className="kpi-icon"><Clock size={20} className="text-green-400" /></div>
        <div className="kpi-info">
          <span className="kpi-label">Tempo Total</span>
          <span className="kpi-value">{isRunning ? "Executando..." : duration}</span>
        </div>
      </div>

      <div className="kpi-card">
        <div className="kpi-icon"><Target size={20} className="text-purple-400" /></div>
        <div className="kpi-info">
          <span className="kpi-label">Agent</span>
          <span className="kpi-value">{execution?.agentName || "-"}</span>
        </div>
      </div>
    </div>
  );
}