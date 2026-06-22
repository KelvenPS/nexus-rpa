import { useEffect, useState } from "react";
import { executionsApi, type Execution, type ExecutionLog } from "../api/executions.api";
import { robotsApi } from "../api/robots.api";
import type { Robot } from "../types/robot.types";
import { Terminal, CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { LoadingState } from "../components/ui/LoadingState";
import { EmptyState } from "../components/ui/EmptyState";

export function LogsPage() {
  const [robots, setRobots] = useState<Robot[]>([]);
  const [selectedRobotId, setSelectedRobotId] = useState<string>("");
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [selectedExecutionId, setSelectedExecutionId] = useState<string>("");
  const [logs, setLogs] = useState<ExecutionLog[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  useEffect(() => {
    async function loadRobots() {
      try {
        const data = await robotsApi.getRobots();
        setRobots(data);
        if (data.length > 0) {
          setSelectedRobotId(data[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadRobots();
  }, []);

  useEffect(() => {
    if (!selectedRobotId) return;
    async function loadExecutions() {
      try {
        const data = await executionsApi.getRecentExecutions(selectedRobotId);
        setExecutions(data);
        if (data.length > 0) {
          setSelectedExecutionId(data[0].id);
        } else {
          setSelectedExecutionId("");
          setLogs([]);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadExecutions();
  }, [selectedRobotId]);

  useEffect(() => {
    if (!selectedExecutionId) {
      setLogs([]);
      return;
    }
    async function loadLogs() {
      setIsLoadingLogs(true);
      try {
        const data = await executionsApi.getLogs(selectedExecutionId);
        setLogs(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoadingLogs(false);
      }
    }
    loadLogs();
  }, [selectedExecutionId]);

  const getLogStatusClass = (status: string) => {
    switch (status) {
      case "SUCCESS": return "log-success";
      case "ERROR": return "log-error";
      case "WARNING": return "log-warning";
      default: return "log-info";
    }
  };

  const getLogIcon = (status: string) => {
    switch (status) {
      case "SUCCESS": return <CheckCircle2 size={14} />;
      case "ERROR": return <AlertTriangle size={14} />;
      case "WARNING": return <Info size={14} />;
      default: return <Terminal size={14} />;
    }
  };

  const selectedExec = executions.find((e) => e.id === selectedExecutionId);

  return (
    <>
      <header className="topbar">
        <div>
          <p className="breadcrumb">RPA / Logs</p>
          <h1>Logs do Sistema</h1>
        </div>

        <div className="topbar-actions" style={{ gap: 12 }}>
          {robots.length > 0 && (
            <div className="select-wrapper">
              <label>Robô:</label>
              <select
                value={selectedRobotId}
                onChange={(e) => setSelectedRobotId(e.target.value)}
                className="custom-select"
              >
                {robots.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {executions.length > 0 && (
            <div className="select-wrapper">
              <label>Execução:</label>
              <select
                value={selectedExecutionId}
                onChange={(e) => setSelectedExecutionId(e.target.value)}
                className="custom-select"
              >
                {executions.map((exec) => (
                  <option key={exec.id} value={exec.id}>
                    {exec.startedAt ? new Date(exec.startedAt).toLocaleString("pt-BR") : exec.id} ({exec.status})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </header>

      {selectedExec && (
        <section className="execution-summary-card">
          <div className="summary-field">
            <span>Status da Execução</span>
            <strong className={`status-text-${selectedExec.status.toLowerCase()}`}>
              {selectedExec.status}
            </strong>
          </div>
          <div className="summary-field">
            <span>Tempo de Execução</span>
            <strong>{selectedExec.durationMs ? `${(selectedExec.durationMs / 1000).toFixed(2)}s` : "-"}</strong>
          </div>
          <div className="summary-field">
            <span>ID da Execução</span>
            <strong style={{ fontFamily: "monospace", fontSize: 13 }}>{selectedExec.id}</strong>
          </div>
          {selectedExec.errorMessage && (
            <div className="summary-error-alert">
              <strong>Erro:</strong> {selectedExec.errorMessage}
            </div>
          )}
        </section>
      )}

      {isLoadingLogs ? (
        <LoadingState message="Carregando logs da execução..." />
      ) : logs.length === 0 ? (
        <EmptyState
          icon={<Terminal size={40} />}
          title="Nenhum log para exibir"
          description={executions.length === 0 ? "Execute um fluxo no Builder para gerar logs operacionais." : "Selecione uma execução válida para ver os detalhes."}
        />
      ) : (
        <section className="terminal-panel">
          <div className="terminal-header">
            <div className="terminal-dots">
              <span className="dot red" />
              <span className="dot yellow" />
              <span className="dot green" />
            </div>
            <span>Visualizador de Logs RPA</span>
          </div>

          <div className="terminal-body">
            {logs.map((log) => (
              <div className={`log-row ${getLogStatusClass(log.status)}`} key={log.id}>
                <span className="log-time">
                  {log.createdAt ? new Date(log.createdAt).toLocaleTimeString("pt-BR") : ""}
                </span>
                <span className="log-icon-wrap">
                  {getLogIcon(log.status)}
                </span>
                <span className="log-node">
                  [{log.nodeTitle || log.actionType || "SISTEMA"}]
                </span>
                <span className="log-message">{log.message}</span>
                {log.durationMs !== undefined && log.durationMs !== null && (
                  <span className="log-duration">({log.durationMs}ms)</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <style>{`
        .select-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .select-wrapper label {
          font-size: 13px;
          font-weight: 700;
          color: #475569;
        }

        .custom-select {
          height: 44px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          padding: 0 14px;
          font-weight: 600;
          outline: none;
          color: #0f172a;
        }

        .execution-summary-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          padding: 20px;
          display: flex;
          flex-wrap: wrap;
          gap: 32px;
          margin-bottom: 24px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }

        .summary-field span {
          display: block;
          font-size: 12px;
          color: #64748b;
          margin-bottom: 4px;
        }

        .summary-field strong {
          font-size: 16px;
        }

        .status-text-success { color: #16a34a; }
        .status-text-error { color: #dc2626; }
        .status-text-running { color: #2563eb; }
        .status-text-cancelled { color: #d97706; }

        .summary-error-alert {
          width: 100%;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 10px;
          font-size: 14px;
          margin-top: 10px;
        }

        .empty-logs-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 24px;
          padding: 40px;
          text-align: center;
          color: #64748b;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .terminal-panel {
          background: #0f172a;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3);
          border: 1px solid #1e293b;
        }

        .terminal-header {
          background: #1e293b;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          color: #94a3b8;
          font-size: 13px;
          font-weight: 600;
          border-bottom: 1px solid #334155;
        }

        .terminal-dots {
          position: absolute;
          left: 16px;
          display: flex;
          gap: 6px;
        }

        .dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          display: inline-block;
        }

        .dot.red { background: #ef4444; }
        .dot.yellow { background: #f59e0b; }
        .dot.green { background: #10b981; }

        .terminal-body {
          padding: 20px;
          min-height: 300px;
          max-height: 500px;
          overflow-y: auto;
          font-family: Consolas, Monaco, monospace;
          font-size: 13.5px;
          line-height: 1.6;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .log-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
        }

        .log-time {
          color: #475569;
          min-width: 70px;
        }

        .log-icon-wrap {
          margin-top: 2px;
        }

        .log-node {
          font-weight: 700;
          min-width: 120px;
        }

        .log-info { color: #cbd5e1; }
        .log-info .log-node { color: #38bdf8; }

        .log-success { color: #4ade80; }
        .log-success .log-node { color: #4ade80; }

        .log-warning { color: #facc15; }
        .log-warning .log-node { color: #facc15; }

        .log-error { color: #f87171; }
        .log-error .log-node { color: #f87171; }

        .log-duration {
          color: #64748b;
          font-size: 11px;
        }
      `}</style>
    </>
  );
}
