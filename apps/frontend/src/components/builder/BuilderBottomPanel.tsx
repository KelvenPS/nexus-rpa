import { useState, useEffect } from "react";
import { Terminal, Clock, Activity, Monitor, ChevronUp, ChevronDown, CheckCircle, XCircle, Info } from "lucide-react";
import { agentsApi, type Agent } from "../../api/agents.api";
import type { Execution, ExecutionLog } from "../../api/executions.api";

type Tab = "overview" | "logs" | "history" | "metrics" | "agents";

interface BuilderBottomPanelProps {
  execution: Execution | null;
  logs: ExecutionLog[];
}

export function BuilderBottomPanel({ execution, logs }: BuilderBottomPanelProps) {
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
      case "SUCCESS": return <CheckCircle size={14} className="text-emerald-400" />;
      case "ERROR": return <XCircle size={14} className="text-red-400" />;
      case "WARNING": return <Info size={14} className="text-amber-400" />;
      default: return <Info size={14} className="text-blue-400" />;
    }
  };

  return (
    <section className={`builder-bottom-panel ${isExpanded ? 'expanded' : 'collapsed'}`}>
      <header className="panel-header" onClick={togglePanel}>
        <div className="panel-tabs" onClick={(e) => e.stopPropagation()}>
          <button 
            className={`tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            <Activity size={16} /> Visão Geral
          </button>
          <button 
            className={`tab ${activeTab === "logs" ? "active" : ""}`}
            onClick={() => setActiveTab("logs")}
          >
            <Terminal size={16} /> Logs
          </button>
          <button 
            className={`tab ${activeTab === "history" ? "active" : ""}`}
            onClick={() => setActiveTab("history")}
          >
            <Clock size={16} /> Histórico
          </button>
          <button 
            className={`tab ${activeTab === "agents" ? "active" : ""}`}
            onClick={() => setActiveTab("agents")}
          >
            <Monitor size={16} /> Agents
          </button>
        </div>
        
        <div className="panel-controls">
          <button className="btn-icon" onClick={togglePanel} title={isExpanded ? "Minimizar" : "Expandir"}>
            {isExpanded ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </button>
        </div>
      </header>

      <div className="panel-content">
        {activeTab === "logs" && (
          <div className="logs-container">
            {logs.length === 0 ? (
              <div className="empty-state">Nenhuma execução realizada ainda.</div>
            ) : (
              <table className="logs-table">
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
                    <tr key={log.id}>
                      <td>{new Date(log.createdAt).toLocaleTimeString()}</td>
                      <td>{log.nodeTitle || "-"}</td>
                      <td>{log.actionType || "-"}</td>
                      <td>
                        <span className="log-status">
                          {getStatusIcon(log.status)}
                          {log.status}
                        </span>
                      </td>
                      <td>{log.message}</td>
                      <td>{log.durationMs ? `${log.durationMs}ms` : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === "agents" && (
          <div className="agents-container">
            {agents.length === 0 ? (
              <div className="empty-state">Nenhum agent conectado.</div>
            ) : (
              <table className="logs-table">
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
                      <td>{a.hostname}</td>
                      <td>
                        <span className={`status-badge ${a.status === 'ONLINE' ? 'online' : 'offline'}`}>
                          {a.status}
                        </span>
                      </td>
                      <td>{a.os || "Desconhecido"}</td>
                      <td>{a.freeMemoryMb ? `${a.freeMemoryMb} MB` : "-"}</td>
                      <td>{a.lastHeartbeatAt ? new Date(a.lastHeartbeatAt).toLocaleTimeString() : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
        
        {(activeTab === "overview" || activeTab === "history" || activeTab === "metrics") && (
          <div className="empty-state">
            Em desenvolvimento
          </div>
        )}
      </div>
      {isOpen && tab === "overview" && (
        <div className="bottom-grid">
          <div className="bottom-card">
            <CheckCircle2 size={18} />
            <strong>7/10 etapas concluídas</strong>
            <span>Execução atual em andamento</span>
          </div>

          <div className="bottom-card">
            <Clock3 size={18} />
            <strong>Tempo parcial: 23.7s</strong>
            <span>Média por etapa: 1.97s</span>
          </div>

          <div className="bottom-card">
            <Activity size={18} />
            <strong>Fluxo em execução</strong>
            <span>Etapa atual: Maximizar janela</span>
          </div>

          <div className="bottom-card">
            <Bot size={18} />
            <strong>Agent SRV-RPA</strong>
            <span>Online e disponível</span>
          </div>
        </div>
      )}

      {isOpen && tab === "logs" && (
        <div className="log-list">
          <p><FileText size={16} /> 16:08:01 — Início da execução do robô.</p>
          <p><FileText size={16} /> 16:08:04 — Ação Abrir SGU concluída.</p>
          <p><FileText size={16} /> 16:08:08 — Login detectado com sucesso.</p>
          <p><FileText size={16} /> 16:08:12 — Etapa Maximizar janela em execução.</p>
        </div>
      )}

      {isOpen && tab === "history" && (
        <div className="bottom-grid">
          <div className="bottom-card">
            <strong>Hoje, 10:24</strong>
            <span>Sucesso • 01:42 • SRV-RPA</span>
          </div>

          <div className="bottom-card">
            <strong>Ontem, 15:10</strong>
            <span>Sucesso • 01:51 • SRV-RPA</span>
          </div>

          <div className="bottom-card">
            <strong>Ontem, 09:02</strong>
            <span>Erro • janela não encontrada</span>
          </div>
        </div>
      )}

      {isOpen && tab === "metrics" && (
        <div className="bottom-grid">
          <div className="bottom-card">
            <strong>Taxa de sucesso</strong>
            <span>98.4% nas últimas execuções</span>
          </div>

          <div className="bottom-card">
            <strong>Maior gargalo</strong>
            <span>Aguardar login • média 2.1s</span>
          </div>

          <div className="bottom-card">
            <strong>Etapa mais instável</strong>
            <span>Focar janela • 1 falha recente</span>
          </div>
        </div>
      )}

      {isOpen && tab === "agents" && (
        <div className="bottom-grid">
          <div className="bottom-card">
            <Server size={18} />
            <strong>SRV-RPA</strong>
            <span>Online • Último heartbeat há 8s</span>
          </div>

          <div className="bottom-card">
            <Server size={18} />
            <strong>Fila atual</strong>
            <span>0 jobs pendentes</span>
          </div>
        </div>
      )}
    </section>
  );
}