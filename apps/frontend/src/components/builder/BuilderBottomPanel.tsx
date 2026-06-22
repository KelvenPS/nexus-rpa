import { useState, useEffect } from "react";
import { Terminal, Clock, Activity, Monitor, ChevronUp, ChevronDown, CheckCircle, XCircle, Info } from "lucide-react";
import { agentsApi, type Agent } from "../../api/agents.api";
import type { Execution, ExecutionLog } from "../../api/executions.api";

type Tab = "overview" | "logs" | "history" | "agents";

interface BuilderBottomPanelProps {
  execution: Execution | null;
  logs: ExecutionLog[];
}

export function BuilderBottomPanel({ execution: _execution, logs }: BuilderBottomPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>("logs");
  const [isExpanded, setIsExpanded] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);

  useEffect(() => {
    if (activeTab === "agents") {
      agentsApi.getAgents().then(setAgents).catch(console.error);
    }
  }, [activeTab]);

  const togglePanel = () => {
    setIsExpanded(!isExpanded);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUCCESS": return <CheckCircle size={13} />;
      case "ERROR": return <XCircle size={13} />;
      case "WARNING": return <Info size={13} />;
      default: return <Info size={13} />;
    }
  };

  return (
    <section className={`builder-bottom-panel-premium ${isExpanded ? 'expanded' : 'collapsed'}`}>
      <header className="panel-header" onClick={togglePanel}>
        <div className="panel-tabs-group" onClick={(e) => e.stopPropagation()}>
          <button 
            className={`panel-tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            <Activity size={15} /> 
            <span>Visão Geral</span>
          </button>
          <button 
            className={`panel-tab ${activeTab === "logs" ? "active" : ""}`}
            onClick={() => setActiveTab("logs")}
          >
            <Terminal size={15} /> 
            <span>Logs</span>
          </button>
          <button 
            className={`panel-tab ${activeTab === "history" ? "active" : ""}`}
            onClick={() => setActiveTab("history")}
          >
            <Clock size={15} /> 
            <span>Histórico</span>
          </button>
          <button 
            className={`panel-tab ${activeTab === "agents" ? "active" : ""}`}
            onClick={() => setActiveTab("agents")}
          >
            <Monitor size={15} /> 
            <span>Agents</span>
          </button>
        </div>
        
        <div className="panel-controls">
          <button className="collapse-toggle-btn" onClick={togglePanel} title={isExpanded ? "Recolher painel" : "Expandir painel"}>
            {isExpanded ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </button>
        </div>
      </header>

      <div className="panel-content-body">
        {activeTab === "logs" && (
          <div className="logs-tab-view">
            {logs.length === 0 ? (
              <div className="panel-empty-state">Nenhuma execução realizada ainda neste fluxo.</div>
            ) : (
              <div className="table-wrapper">
                <table className="premium-logs-table">
                  <thead>
                    <tr>
                      <th>Hora</th>
                      <th>Nó</th>
                      <th>Ação</th>
                      <th>Status</th>
                      <th>Mensagem</th>
                      <th>Duração</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id} className={`log-row-${log.status.toLowerCase()}`}>
                        <td className="log-time-col">{new Date(log.createdAt).toLocaleTimeString()}</td>
                        <td className="log-node-col">{log.nodeTitle || "-"}</td>
                        <td className="log-action-col"><code>{log.actionType || "-"}</code></td>
                        <td>
                          <span className={`status-badge-pill status-${log.status.toLowerCase()}`}>
                            {getStatusIcon(log.status)}
                            <span>{log.status}</span>
                          </span>
                        </td>
                        <td className="log-msg-col">{log.message}</td>
                        <td className="log-duration-col">{log.durationMs ? `${log.durationMs}ms` : "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "agents" && (
          <div className="agents-tab-view">
            {agents.length === 0 ? (
              <div className="panel-empty-state">Nenhum agent conectado.</div>
            ) : (
              <div className="table-wrapper">
                <table className="premium-logs-table">
                  <thead>
                    <tr>
                      <th>Hostname</th>
                      <th>Status</th>
                      <th>OS</th>
                      <th>Memória Livre</th>
                      <th>Último Heartbeat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agents.map(a => (
                      <tr key={a.id}>
                        <td><strong>{a.hostname}</strong></td>
                        <td>
                          <span className={`status-badge-pill status-${a.status === 'ONLINE' ? 'success' : 'error'}`}>
                            {getStatusIcon(a.status === 'ONLINE' ? 'SUCCESS' : 'ERROR')}
                            <span>{a.status}</span>
                          </span>
                        </td>
                        <td>{a.os || "Desconhecido"}</td>
                        <td>{a.freeMemoryMb ? `${a.freeMemoryMb} MB` : "-"}</td>
                        <td>{a.lastHeartbeatAt ? new Date(a.lastHeartbeatAt).toLocaleTimeString() : "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        
        {(activeTab === "overview" || activeTab === "history") && (
          <div className="panel-empty-state">
            Este painel está em desenvolvimento e estará pronto em breve.
          </div>
        )}
      </div>
    </section>
  );
}