import { useEffect, useState } from "react";
import { dashboardApi, type DashboardSummary } from "../api/dashboard.api";
import { Bot, Server, CheckCircle2, Clock, Activity, Plus, List, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { LoadingState } from "../components/ui/LoadingState";
import { ErrorState } from "../components/ui/ErrorState";

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchSummary() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await dashboardApi.getSummary();
      setSummary(data);
    } catch {
      setError("Não foi possível carregar os dados do painel. Verifique se o backend está online.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchSummary();
  }, []);

  if (isLoading) return <LoadingState message="Carregando painel..." />;

  if (error || !summary) {
    return (
      <>
        <header className="topbar">
          <div>
            <p className="breadcrumb">RPA / Dashboard</p>
            <h1>Painel Geral</h1>
          </div>
        </header>
        <ErrorState message={error ?? "Erro desconhecido."} onRetry={fetchSummary} />
      </>
    );
  }

  const formatDuration = (ms: number) => {
    if (ms === 0) return "0s";
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const stats = [
    { label: "Robôs Cadastrados", value: summary.robotsTotal, colorClass: "robots", Icon: Bot },
    { label: "Robôs Ativos", value: summary.robotsActive, colorClass: "active-robots", Icon: Bot },
    { label: "Execuções Hoje", value: summary.executionsToday, colorClass: "executions", Icon: Activity },
    { label: "Taxa de Sucesso", value: `${summary.successRate}%`, colorClass: "success", Icon: CheckCircle2 },
    { label: "Tempo Médio", value: formatDuration(summary.averageDurationMs), colorClass: "duration", Icon: Clock },
    { label: "Agents Online", value: summary.agentsOnline, colorClass: "agents", Icon: Server },
  ];

  const hasActivity = summary.executionsToday > 0 || summary.robotsTotal > 0;

  return (
    <>
      <header className="topbar">
        <div>
          <p className="breadcrumb">RPA / Dashboard</p>
          <h1>Painel Geral de Automações</h1>
        </div>
      </header>

      <section className="dashboard-grid">
        {stats.map(({ label, value, colorClass, Icon }) => (
          <article className="stat-card" key={label}>
            <div className={`stat-icon ${colorClass}`}>
              <Icon size={22} />
            </div>
            <div className="stat-info">
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          </article>
        ))}
      </section>

      {!hasActivity ? (
        <section className="dashboard-start-card">
          <div className="start-icon">
            <Bot size={40} />
          </div>
          <div>
            <h2>Comece seu primeiro robô RPA</h2>
            <p>
              Crie um fluxo visual, adicione ações e execute uma simulação para validar sua automação.
            </p>
          </div>
          <div className="start-actions">
            <Link to="/robots" className="primary-button" style={{ display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
              <Plus size={16} /> Criar robô
            </Link>
          </div>
        </section>
      ) : (
        <section className="dashboard-quick-actions">
          <h2 style={{ margin: "0 0 16px", fontSize: 17, fontWeight: 700, color: "#0f172a" }}>Atalhos rápidos</h2>
          <div className="quick-actions-grid">
            <Link to="/robots" className="quick-action-card">
              <div className="quick-action-icon" style={{ background: "#eff6ff", color: "#1455ff" }}>
                <Plus size={20} />
              </div>
              <strong>Criar novo robô</strong>
              <span>Monte um novo fluxo de automação</span>
            </Link>

            <Link to="/robots" className="quick-action-card">
              <div className="quick-action-icon" style={{ background: "#ecfdf5", color: "#047857" }}>
                <Bot size={20} />
              </div>
              <strong>Ver robôs</strong>
              <span>Gerencie e execute automações</span>
            </Link>

            <Link to="/executions" className="quick-action-card">
              <div className="quick-action-icon" style={{ background: "#faf5ff", color: "#7c3aed" }}>
                <Play size={20} />
              </div>
              <strong>Ver execuções</strong>
              <span>Acompanhe o histórico de execuções</span>
            </Link>

            <Link to="/agents" className="quick-action-card">
              <div className="quick-action-icon" style={{ background: "#f0fdfa", color: "#0d9488" }}>
                <Server size={20} />
              </div>
              <strong>Ver agents</strong>
              <span>Monitore os agents conectados</span>
            </Link>

            <Link to="/logs" className="quick-action-card">
              <div className="quick-action-icon" style={{ background: "#fff7ed", color: "#c2410c" }}>
                <List size={20} />
              </div>
              <strong>Ver logs</strong>
              <span>Analise logs operacionais</span>
            </Link>
          </div>
        </section>
      )}

      <style>{`
        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 18px;
          margin-bottom: 28px;
        }

        .stat-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 14px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.04);
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .stat-icon.robots { background: #eff6ff; color: #1455ff; }
        .stat-icon.active-robots { background: #ecfdf5; color: #10b981; }
        .stat-icon.executions { background: #faf5ff; color: #a855f7; }
        .stat-icon.success { background: #f0fdf4; color: #22c55e; }
        .stat-icon.duration { background: #fffbeb; color: #f59e0b; }
        .stat-icon.agents { background: #f0fdfa; color: #0d9488; }

        .stat-info span { display: block; font-size: 12.5px; color: #64748b; font-weight: 500; margin-bottom: 2px; }
        .stat-info strong { display: block; font-size: 22px; color: #0f172a; font-weight: 800; }

        .dashboard-start-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 24px;
          padding: 36px;
          display: flex;
          align-items: center;
          gap: 28px;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.04);
        }

        .start-icon {
          width: 72px;
          height: 72px;
          border-radius: 20px;
          background: #eff6ff;
          color: #1455ff;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .dashboard-start-card h2 { margin: 0 0 8px; font-size: 20px; font-weight: 800; color: #0f172a; }
        .dashboard-start-card p { margin: 0 0 20px; color: #475569; line-height: 1.6; max-width: 500px; font-size: 14.5px; }

        .start-actions { display: flex; gap: 10px; flex-wrap: wrap; }

        .dashboard-quick-actions {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 24px;
          padding: 28px;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.04);
        }

        .quick-actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          gap: 14px;
        }

        .quick-action-card {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 18px;
          border: 1px solid #f1f5f9;
          border-radius: 16px;
          background: #f8fafc;
          text-decoration: none;
          transition: all 0.15s;
          cursor: pointer;
        }

        .quick-action-card:hover {
          border-color: #bfdbfe;
          background: #f0f7ff;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.06);
        }

        .quick-action-icon {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          display: grid;
          place-items: center;
        }

        .quick-action-card strong { display: block; font-size: 14px; font-weight: 700; color: #0f172a; }
        .quick-action-card span { display: block; font-size: 12.5px; color: #64748b; line-height: 1.4; }
      `}</style>
    </>
  );
}
