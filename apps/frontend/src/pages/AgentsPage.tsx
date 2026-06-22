import { useEffect, useState } from "react";
import { agentsApi, type Agent } from "../api/agents.api";
import { Server, Monitor, Cpu, HardDrive, Plus, RefreshCw } from "lucide-react";
import { LoadingState } from "../components/ui/LoadingState";
import { ErrorState } from "../components/ui/ErrorState";
import { EmptyState } from "../components/ui/EmptyState";
import { StatusBadge } from "../components/ui/StatusBadge";
import { Modal } from "../components/ui/Modal";

export function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showConnectModal, setShowConnectModal] = useState(false);

  async function loadAgents() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await agentsApi.getAgents();
      setAgents(data);
    } catch {
      setError("Não foi possível carregar os agents. Verifique se o backend está online.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAgents();
  }, []);

  const isOnline = (agent: Agent) => {
    if (agent.status === "ONLINE" || agent.status === "BUSY") {
      if (!agent.lastHeartbeatAt) return false;
      const diff = Date.now() - new Date(agent.lastHeartbeatAt).getTime();
      return diff < 60_000;
    }
    return false;
  };

  const effectiveStatus = (agent: Agent): string => {
    if (agent.status === "ONLINE" || agent.status === "BUSY") {
      return isOnline(agent) ? agent.status : "OFFLINE";
    }
    return agent.status;
  };

  const formatHeartbeat = (timeStr?: string) => {
    if (!timeStr) return "Nunca";
    const diff = Date.now() - new Date(timeStr).getTime();
    if (diff < 60_000) return `${Math.floor(diff / 1000)}s atrás`;
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}min atrás`;
    return new Date(timeStr).toLocaleString("pt-BR");
  };

  if (isLoading) return <LoadingState message="Carregando agents..." />;

  return (
    <>
      <header className="topbar">
        <div>
          <p className="breadcrumb">RPA / Agents</p>
          <h1>Agents de Execução</h1>
        </div>

        <div className="topbar-actions">
          <button
            onClick={loadAgents}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "0 16px", height: 44, borderRadius: 12, border: "1px solid #e2e8f0", background: "#fff", fontWeight: 600, cursor: "pointer", color: "#475569", fontSize: 14 }}
          >
            <RefreshCw size={16} /> Atualizar
          </button>
          <button
            className="primary-button"
            onClick={() => setShowConnectModal(true)}
            style={{ display: "flex", alignItems: "center", gap: 6 }}
          >
            <Plus size={18} /> Conectar novo agent
          </button>
        </div>
      </header>

      {error && (
        <div style={{ marginBottom: 24 }}>
          <ErrorState message={error} onRetry={loadAgents} />
        </div>
      )}

      {agents.length === 0 ? (
        <EmptyState
          icon={<Server size={48} />}
          title="Nenhum agent conectado"
          description="Instale e conecte um agent para executar automações desktop ou navegador."
          action={
            <button
              className="primary-button"
              onClick={() => setShowConnectModal(true)}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Plus size={16} /> Conectar novo agent
            </button>
          }
        />
      ) : (
        <section className="agents-grid">
          {agents.map((agent) => {
            const status = effectiveStatus(agent);
            return (
              <article className="agent-card" key={agent.id}>
                <div className="agent-card-header">
                  <div className="agent-icon">
                    <Monitor size={22} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3>{agent.name}</h3>
                    <p className="hostname-text">{agent.hostname}</p>
                  </div>
                  <StatusBadge status={status} />
                </div>

                <div className="agent-meta-row">
                  {agent.os && <span className="agent-tag">{agent.os}</span>}
                  {agent.arch && <span className="agent-tag">{agent.arch}</span>}
                  {agent.version && <span className="agent-tag">v{agent.version}</span>}
                </div>

                <div className="metrics-box">
                  <div className="metric-row">
                    <Cpu size={15} />
                    <span>CPU</span>
                    <strong>{agent.cpuUsage != null ? `${agent.cpuUsage.toFixed(1)}%` : "—"}</strong>
                  </div>
                  <div className="metric-row">
                    <HardDrive size={15} />
                    <span>Memória</span>
                    <strong>
                      {agent.memoryUsage != null ? `${agent.memoryUsage.toFixed(1)}%` : "—"}
                      {agent.totalMemoryMb ? ` (${Math.round(agent.totalMemoryMb / 1024)}GB)` : ""}
                    </strong>
                  </div>
                </div>

                {agent.capabilitiesJson && agent.capabilitiesJson.length > 0 && (
                  <div className="capabilities-container">
                    <span>Capacidades</span>
                    <div className="tags-flex">
                      {agent.capabilitiesJson.map((cap) => (
                        <span className="cap-tag" key={cap}>{cap}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="agent-card-footer">
                  <span>Último heartbeat</span>
                  <strong>{formatHeartbeat(agent.lastHeartbeatAt)}</strong>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Modal instrução de instalação */}
      <Modal isOpen={showConnectModal} onClose={() => setShowConnectModal(false)} title="Conectar novo agent" size="md">
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <p style={{ margin: 0, color: "#475569", fontSize: 14, lineHeight: 1.6 }}>
            Para conectar um agent Nexus RPA, instale-o na máquina de execução e configure o endpoint desta plataforma.
          </p>

          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20 }}>
            <p style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: "#475569" }}>Em breve: instalador automático</p>
            <p style={{ margin: 0, fontSize: 13, color: "#64748b", lineHeight: 1.6 }}>
              O instalador do Nexus Agent estará disponível em breve. Ele permitirá conectar máquinas Windows, Linux e macOS como agents de execução.
            </p>
          </div>

          <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 12, padding: 16 }}>
            <p style={{ margin: 0, fontSize: 13, color: "#b45309" }}>
              <strong>Endpoint do servidor:</strong>{" "}
              <code style={{ fontFamily: "monospace", background: "#fef3c7", padding: "2px 6px", borderRadius: 4 }}>
                {window.location.origin.replace("5173", "3333")}
              </code>
            </p>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              style={{ padding: "10px 20px", borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", fontWeight: 600, cursor: "pointer", color: "#475569" }}
              onClick={() => setShowConnectModal(false)}
            >
              Fechar
            </button>
          </div>
        </div>
      </Modal>

      <style>{`
        .agents-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 20px;
        }

        .agent-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          padding: 22px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.04);
        }

        .agent-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .agent-icon {
          width: 44px;
          height: 44px;
          border-radius: 14px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          color: #475569;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .agent-card h3 { margin: 0; font-size: 15px; font-weight: 700; color: #0f172a; }
        .hostname-text { margin: 3px 0 0; font-size: 12px; color: #64748b; font-family: monospace; }

        .agent-meta-row { display: flex; gap: 6px; flex-wrap: wrap; }
        .agent-tag { font-size: 11px; font-weight: 600; background: #f1f5f9; color: #64748b; padding: 3px 8px; border-radius: 6px; }

        .metrics-box {
          background: #f8fafc;
          border: 1px solid #f1f5f9;
          border-radius: 12px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .metric-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #475569;
        }

        .metric-row span { flex: 1; }
        .metric-row strong { color: #0f172a; font-weight: 700; }

        .capabilities-container { display: flex; flex-direction: column; gap: 8px; }
        .capabilities-container > span { font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
        .tags-flex { display: flex; flex-wrap: wrap; gap: 6px; }
        .cap-tag { font-size: 12px; font-weight: 600; background: #eff6ff; color: #1d4ed8; padding: 4px 8px; border-radius: 6px; }

        .agent-card-footer {
          border-top: 1px solid #f1f5f9;
          padding-top: 14px;
          display: flex;
          justify-content: space-between;
          font-size: 12.5px;
          color: #64748b;
        }

        .agent-card-footer strong { color: #475569; font-weight: 600; }
      `}</style>
    </>
  );
}
