import { useEffect, useState } from "react";
import { Bot, Play, Search, Plus, Trash2, Pencil } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { robotsApi } from "../api/robots.api";
import { executionsApi } from "../api/executions.api";
import { flowsApi } from "../api/flows.api";
import { Modal } from "../components/ui/Modal";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { LoadingState } from "../components/ui/LoadingState";
import { ErrorState } from "../components/ui/ErrorState";
import { EmptyState } from "../components/ui/EmptyState";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useToast } from "../components/ui/Toast";

interface RobotForm {
  name: string;
  description: string;
  environment: "development" | "homologation" | "production";
  status: "ACTIVE" | "DRAFT";
}

const defaultForm: RobotForm = {
  name: "",
  description: "",
  environment: "development",
  status: "ACTIVE",
};

export function RobotsPage() {
  const [robots, setRobots] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm] = useState<RobotForm>(defaultForm);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [executingId, setExecutingId] = useState<string | null>(null);

  const navigate = useNavigate();
  const toast = useToast();

  async function loadRobots() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await robotsApi.getRobots();
      setRobots(data);
    } catch (err: any) {
      setError("Não foi possível carregar os robôs. Verifique se o backend está online.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadRobots();
  }, []);

  const handleCreateRobot = async () => {
    if (!form.name.trim()) {
      toast.warning("Informe o nome do robô.");
      return;
    }

    const slug = form.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");

    setIsSaving(true);
    try {
      const newRobot = await robotsApi.createRobot({
        name: form.name,
        slug,
        description: form.description || undefined,
        environment: form.environment,
      });
      toast.success("Robô criado com sucesso!");
      setShowCreateModal(false);
      setForm(defaultForm);
      navigate(`/robots/${newRobot.id}/builder`);
    } catch (e: any) {
      toast.error("Erro ao criar robô: " + (e.message || "Tente um nome diferente."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRobot = async () => {
    if (!deleteTarget) return;
    try {
      await robotsApi.deleteRobot(deleteTarget);
      setRobots((prev) => prev.filter((r) => r.id !== deleteTarget));
      toast.success("Robô excluído com sucesso.");
    } catch (err: any) {
      toast.error("Erro ao excluir robô: " + err.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleExecuteRobot = async (robotId: string) => {
    setExecutingId(robotId);
    try {
      const flows = await flowsApi.getFlowsByRobotId(robotId);
      if (flows.length === 0) {
        toast.warning("Este robô não possui fluxos criados. Acesse o Builder primeiro.");
        return;
      }
      const exec = await executionsApi.triggerExecution(flows[0].id);
      toast.success(`Execução finalizada com status: ${exec.status}`);
      await loadRobots();
    } catch (err: any) {
      toast.error("Erro ao executar robô: " + err.message);
    } finally {
      setExecutingId(null);
    }
  };

  const filteredRobots = robots.filter((r) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (r.description && r.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const envLabel: Record<string, string> = {
    development: "Desenvolvimento",
    homologation: "Homologação",
    production: "Produção",
  };

  if (isLoading) return <LoadingState message="Carregando robôs..." />;

  return (
    <>
      <header className="topbar">
        <div>
          <p className="breadcrumb">RPA / Robôs</p>
          <h1>Robôs de Automação</h1>
        </div>

        <div className="topbar-actions">
          <div className="search-box">
            <Search size={18} />
            <input
              placeholder="Buscar robôs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <button
            className="primary-button"
            onClick={() => { setForm(defaultForm); setShowCreateModal(true); }}
            style={{ display: "flex", alignItems: "center", gap: 6 }}
          >
            <Plus size={18} />
            Novo robô
          </button>
        </div>
      </header>

      {error && (
        <div style={{ marginBottom: 24 }}>
          <ErrorState message={error} onRetry={loadRobots} />
        </div>
      )}

      <section className="section-header">
        <div>
          <h2>Meus robôs</h2>
          <p>{robots.length} robô{robots.length !== 1 ? "s" : ""} cadastrado{robots.length !== 1 ? "s" : ""}</p>
        </div>
      </section>

      {filteredRobots.length === 0 ? (
        <EmptyState
          icon={<Bot size={48} />}
          title="Nenhum robô encontrado"
          description={
            searchQuery
              ? "Nenhum robô corresponde à busca. Tente outro termo."
              : "Crie seu primeiro robô RPA para começar a montar fluxos de automação."
          }
          action={
            !searchQuery ? (
              <button
                className="primary-button"
                onClick={() => { setForm(defaultForm); setShowCreateModal(true); }}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <Plus size={16} /> Criar primeiro robô
              </button>
            ) : undefined
          }
        />
      ) : (
        <section className="robots-grid">
          {filteredRobots.map((robot) => (
            <article className="robot-card" key={robot.id}>
              <div className="robot-card-header">
                <div className="robot-icon">
                  <Bot size={24} />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {robot.name}
                  </h3>
                  <p style={{ margin: 0, fontSize: 13, color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {robot.description || "Sem descrição."}
                  </p>
                </div>

                <StatusBadge status={robot.status} />
              </div>

              <div className="robot-info-grid">
                <div>
                  <span>Ambiente</span>
                  <strong>{envLabel[robot.environment] ?? robot.environment}</strong>
                </div>
                <div>
                  <span>Fluxos</span>
                  <strong>{robot.totalFlows ?? 0}</strong>
                </div>
                <div>
                  <span>Execuções</span>
                  <strong>{robot.totalExecutions ?? 0}</strong>
                </div>
                <div>
                  <span>Última exec.</span>
                  <strong>{robot.totalExecutions > 0 ? "Ver execuções" : "Nenhuma"}</strong>
                </div>
              </div>

              <div className="robot-card-footer">
                <Link className="secondary-button" to={`/robots/${robot.id}/builder`} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <Pencil size={14} /> Abrir builder
                </Link>

                <button
                  className="primary-button small"
                  onClick={() => handleExecuteRobot(robot.id)}
                  disabled={executingId === robot.id}
                  style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                >
                  <Play size={14} />
                  {executingId === robot.id ? "Executando..." : "Executar"}
                </button>

                <button
                  onClick={() => setDeleteTarget(robot.id)}
                  style={{ background: "transparent", border: 0, color: "#94a3b8", cursor: "pointer", padding: 6, borderRadius: 8, display: "inline-flex" }}
                  title="Excluir robô"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Modal criar robô */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Novo Robô" size="md">
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div>
            <label style={labelStyle}>Nome do robô *</label>
            <input
              style={inputStyle}
              placeholder="Ex: Processamento de NF"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              autoFocus
            />
          </div>

          <div>
            <label style={labelStyle}>Descrição</label>
            <textarea
              style={{ ...inputStyle, height: 80, resize: "vertical", paddingTop: 10 }}
              placeholder="Descreva o que este robô faz..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <label style={labelStyle}>Ambiente</label>
              <select
                style={inputStyle}
                value={form.environment}
                onChange={(e) => setForm((f) => ({ ...f, environment: e.target.value as any }))}
              >
                <option value="development">Desenvolvimento</option>
                <option value="homologation">Homologação</option>
                <option value="production">Produção</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Status inicial</label>
              <select
                style={inputStyle}
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as any }))}
              >
                <option value="ACTIVE">Ativo</option>
                <option value="DRAFT">Rascunho</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
            <button
              style={{ padding: "10px 20px", borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", fontWeight: 600, cursor: "pointer", color: "#475569" }}
              onClick={() => setShowCreateModal(false)}
            >
              Cancelar
            </button>
            <button
              className="primary-button"
              onClick={handleCreateRobot}
              disabled={isSaving}
            >
              {isSaving ? "Criando..." : "Criar robô"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Dialog confirmar exclusão */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Excluir robô"
        message="Deseja realmente excluir este robô? Todos os fluxos e execuções associadas serão removidos permanentemente."
        confirmLabel="Excluir"
        onConfirm={handleDeleteRobot}
        onCancel={() => setDeleteTarget(null)}
      />

      <style>{`
        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .section-header h2 {
          margin: 0 0 4px;
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
        }

        .section-header p {
          margin: 0;
          font-size: 13px;
          color: #64748b;
        }

        .robots-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 20px;
        }

        .robot-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          padding: 22px;
          display: flex;
          flex-direction: column;
          gap: 18px;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.04);
          transition: box-shadow 0.2s;
        }

        .robot-card:hover {
          box-shadow: 0 10px 20px -5px rgba(0,0,0,0.1);
        }

        .robot-card-header {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .robot-icon {
          width: 44px;
          height: 44px;
          border-radius: 14px;
          background: #eff6ff;
          color: #1455ff;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .robot-info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          background: #f8fafc;
          border-radius: 14px;
          padding: 14px;
        }

        .robot-info-grid span {
          display: block;
          font-size: 11px;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          font-weight: 700;
          margin-bottom: 2px;
        }

        .robot-info-grid strong {
          font-size: 13px;
          color: #0f172a;
          font-weight: 600;
        }

        .robot-card-footer {
          display: flex;
          align-items: center;
          gap: 8px;
          padding-top: 4px;
          border-top: 1px solid #f1f5f9;
        }

        .robot-card-footer .secondary-button {
          flex: 1;
          text-align: center;
          text-decoration: none;
          justify-content: center;
        }

        .robot-card-footer .primary-button.small {
          flex: 1;
          justify-content: center;
        }
      `}</style>
    </>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: 13, fontWeight: 700, color: "#475569", marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  width: "100%", height: 44, borderRadius: 10, border: "1px solid #e2e8f0",
  padding: "0 14px", fontSize: 14, color: "#0f172a", background: "#fff",
  outline: "none", boxSizing: "border-box",
};
