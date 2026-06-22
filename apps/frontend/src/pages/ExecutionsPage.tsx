import { useEffect, useState } from "react";
import { executionsApi, type Execution } from "../api/executions.api";
import { robotsApi } from "../api/robots.api";
import type { Robot } from "../types/robot.types";
import { Calendar, Clock, Bot, CheckCircle, AlertTriangle, PlayCircle, Loader2, StopCircle, RefreshCw, List } from "lucide-react";
import { Link } from "react-router-dom";
import { LoadingState } from "../components/ui/LoadingState";
import { ErrorState } from "../components/ui/ErrorState";
import { EmptyState } from "../components/ui/EmptyState";
import { StatusBadge } from "../components/ui/StatusBadge";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { ExecutionDetailModal } from "../components/ui/ExecutionDetailModal";
import { useToast } from "../components/ui/Toast";

export function ExecutionsPage() {
  const [robots, setRobots] = useState<Robot[]>([]);
  const [selectedRobotId, setSelectedRobotId] = useState<string>("all");
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [detailExecutionId, setDetailExecutionId] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    async function init() {
      try {
        const data = await robotsApi.getRobots();
        setRobots(data);
      } catch {
        // Não crítico, pode continuar sem filtro
      }
    }
    init();
  }, []);

  async function loadExecutions() {
    setIsLoading(true);
    setError(null);
    try {
      const params = selectedRobotId !== "all" ? { robotId: selectedRobotId } : undefined;
      const data = await executionsApi.listAll(params);
      setExecutions(data);
    } catch {
      setError("Não foi possível carregar as execuções. Verifique se o backend está online.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadExecutions();
  }, [selectedRobotId]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    try {
      await executionsApi.cancelExecution(cancelTarget);
      toast.success("Execução cancelada.");
      await loadExecutions();
    } catch (e: any) {
      toast.error("Erro ao cancelar: " + e.message);
    } finally {
      setCancelTarget(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUCCESS": return <CheckCircle size={16} style={{ color: "#16a34a" }} />;
      case "ERROR": return <AlertTriangle size={16} style={{ color: "#dc2626" }} />;
      case "RUNNING": return <Loader2 size={16} style={{ color: "#2563eb", animation: "spin 1s linear infinite" }} />;
      case "CANCELLED": return <StopCircle size={16} style={{ color: "#d97706" }} />;
      default: return <PlayCircle size={16} style={{ color: "#94a3b8" }} />;
    }
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return "—";
    return new Date(isoString).toLocaleString("pt-BR");
  };

  const formatDuration = (ms?: number) => {
    if (ms == null) return "—";
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const getRobotName = (exec: any) => {
    if (exec.robot?.name) return exec.robot.name;
    const r = robots.find((r) => r.id === exec.robotId);
    return r?.name ?? exec.robotId.substring(0, 8) + "...";
  };

  return (
    <>
      <header className="topbar">
        <div>
          <p className="breadcrumb">RPA / Execuções</p>
          <h1>Histórico de Execuções</h1>
        </div>

        <div className="topbar-actions">
          <select
            value={selectedRobotId}
            onChange={(e) => setSelectedRobotId(e.target.value)}
            style={{ height: 44, borderRadius: 12, border: "1px solid #e2e8f0", background: "#fff", padding: "0 16px", fontWeight: 600, outline: "none", color: "#0f172a", fontSize: 14 }}
          >
            <option value="all">Todos os robôs</option>
            {robots.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
          <button
            onClick={loadExecutions}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "0 16px", height: 44, borderRadius: 12, border: "1px solid #e2e8f0", background: "#fff", fontWeight: 600, cursor: "pointer", color: "#475569", fontSize: 14 }}
          >
            <RefreshCw size={16} /> Atualizar
          </button>
        </div>
      </header>

      {error && (
        <div style={{ marginBottom: 24 }}>
          <ErrorState message={error} onRetry={loadExecutions} />
        </div>
      )}

      {isLoading ? (
        <LoadingState message="Carregando execuções..." />
      ) : executions.length === 0 ? (
        <EmptyState
          icon={<Bot size={48} />}
          title="Nenhuma execução encontrada"
          description="Execute um fluxo no Builder para visualizar o histórico."
          action={
            <Link to="/robots" className="primary-button" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}>
              Ir para Robôs
            </Link>
          }
        />
      ) : (
        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, overflow: "hidden", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.04)" }}>
          <div style={{ padding: "14px 24px", background: "#f8fafc", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#475569" }}>
              {executions.length} execuç{executions.length !== 1 ? "ões" : "ão"} encontrada{executions.length !== 1 ? "s" : ""}
            </span>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Status", "Robô", "Agent", "Início", "Duração", ""].map((h) => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {executions.map((exec) => (
                <tr key={exec.id} style={{ borderTop: "1px solid #f1f5f9" }}>
                  <td style={tdStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {getStatusIcon(exec.status)}
                      <StatusBadge status={exec.status} />
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>{getRobotName(exec)}</span>
                  </td>
                  <td style={tdStyle}>
                    <span style={{ fontSize: 13, color: "#64748b" }}>{exec.agentName || "—"}</span>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#475569" }}>
                      <Calendar size={13} />
                      {formatTime(exec.startedAt)}
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#475569" }}>
                      <Clock size={13} />
                      {formatDuration(exec.durationMs)}
                    </div>
                  </td>
                  <td style={{ ...tdStyle, width: 200 }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={() => setDetailExecutionId(exec.id)}
                        style={{ fontSize: 13, padding: "6px 12px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#fff", color: "#475569", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
                        title="Ver detalhes da execução"
                      >
                        <List size={13} /> Detalhes
                      </button>
                      <Link
                        to={`/robots/${exec.robotId}/builder?executionId=${exec.id}`}
                        style={{ fontSize: 13, padding: "6px 12px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#fff", color: "#475569", textDecoration: "none", fontWeight: 600, whiteSpace: "nowrap" }}
                      >
                        Builder
                      </Link>
                      {exec.status === "RUNNING" && (
                        <button
                          onClick={() => setCancelTarget(exec.id)}
                          style={{ fontSize: 13, padding: "6px 12px", borderRadius: 8, border: 0, background: "#fee2e2", color: "#b91c1c", fontWeight: 600, cursor: "pointer" }}
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <ConfirmDialog
        isOpen={!!cancelTarget}
        title="Cancelar execução"
        message="Deseja realmente cancelar esta execução?"
        confirmLabel="Cancelar execução"
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />

      <ExecutionDetailModal
        executionId={detailExecutionId}
        onClose={() => setDetailExecutionId(null)}
      />

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}

const thStyle: React.CSSProperties = { padding: "12px 20px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", background: "#f8fafc" };
const tdStyle: React.CSSProperties = { padding: "14px 20px", verticalAlign: "middle" };
