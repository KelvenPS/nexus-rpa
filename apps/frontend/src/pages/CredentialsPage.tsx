import { useEffect, useState } from "react";
import { KeyRound, Plus, Trash2, Eye, EyeOff } from "lucide-react";
import { credentialsApi, type Credential, type CreateCredentialData } from "../api/credentials.api";
import { Modal } from "../components/ui/Modal";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { LoadingState } from "../components/ui/LoadingState";
import { ErrorState } from "../components/ui/ErrorState";
import { EmptyState } from "../components/ui/EmptyState";
import { StatusBadge } from "../components/ui/StatusBadge";
import { useToast } from "../components/ui/Toast";

const credentialTypes = ["username_password", "api_key", "oauth2", "certificate", "ssh_key", "smtp"];

const typeLabel: Record<string, string> = {
  username_password: "Usuário e Senha",
  api_key: "Chave de API",
  oauth2: "OAuth 2.0",
  certificate: "Certificado",
  ssh_key: "Chave SSH",
  smtp: "SMTP",
};

const envLabel: Record<string, string> = {
  development: "Desenvolvimento",
  homologation: "Homologação",
  production: "Produção",
};

const defaultForm: CreateCredentialData = {
  name: "",
  type: "username_password",
  environment: "development",
  identifier: "",
  encryptedValue: "",
};

export function CredentialsPage() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<CreateCredentialData>(defaultForm);
  const [isSaving, setIsSaving] = useState(false);
  const [showValue, setShowValue] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const toast = useToast();

  async function loadCredentials() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await credentialsApi.list();
      setCredentials(data);
    } catch (err: any) {
      setError("Não foi possível carregar as credenciais. Verifique se o backend está online.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCredentials();
  }, []);

  const handleCreate = async () => {
    if (!form.name.trim()) { toast.warning("Informe o nome da credencial."); return; }
    if (!form.encryptedValue.trim()) { toast.warning("Informe o valor da credencial."); return; }

    setIsSaving(true);
    try {
      const created = await credentialsApi.create(form);
      setCredentials((prev) => [created, ...prev]);
      toast.success("Credencial criada com sucesso.");
      setShowModal(false);
      setForm(defaultForm);
    } catch (e: any) {
      toast.error("Erro ao criar credencial: " + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await credentialsApi.delete(deleteTarget);
      setCredentials((prev) => prev.filter((c) => c.id !== deleteTarget));
      toast.success("Credencial removida.");
    } catch (e: any) {
      toast.error("Erro ao remover credencial: " + e.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  if (isLoading) return <LoadingState message="Carregando credenciais..." />;

  return (
    <>
      <header className="topbar">
        <div>
          <p className="breadcrumb">RPA / Credenciais</p>
          <h1>Cofre de Credenciais</h1>
        </div>

        <div className="topbar-actions">
          <button
            className="primary-button"
            onClick={() => { setForm(defaultForm); setShowValue(false); setShowModal(true); }}
            style={{ display: "flex", alignItems: "center", gap: 6 }}
          >
            <Plus size={18} /> Nova credencial
          </button>
        </div>
      </header>

      {error && (
        <div style={{ marginBottom: 24 }}>
          <ErrorState message={error} onRetry={loadCredentials} />
        </div>
      )}

      {credentials.length === 0 ? (
        <EmptyState
          icon={<KeyRound size={48} />}
          title="Nenhuma credencial cadastrada"
          description="Cadastre credenciais para uso futuro nas execuções dos robôs."
          action={
            <button
              className="primary-button"
              onClick={() => { setForm(defaultForm); setShowModal(true); }}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Plus size={16} /> Criar credencial
            </button>
          }
        />
      ) : (
        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, overflow: "hidden", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.04)" }}>
          <div style={{ padding: "16px 24px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#475569" }}>
              {credentials.length} credencial{credentials.length !== 1 ? "is" : ""} cadastrada{credentials.length !== 1 ? "s" : ""}
            </span>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {["Nome", "Tipo", "Identificador", "Ambiente", "Valor", ""].map((h) => (
                  <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {credentials.map((cred) => (
                <tr key={cred.id} style={{ borderTop: "1px solid #f1f5f9" }}>
                  <td style={cellStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: "#eff6ff", color: "#1455ff", display: "grid", placeItems: "center" }}>
                        <KeyRound size={16} />
                      </div>
                      <strong style={{ fontSize: 14, color: "#0f172a" }}>{cred.name}</strong>
                    </div>
                  </td>
                  <td style={cellStyle}>
                    <span style={{ fontSize: 13, color: "#475569" }}>{typeLabel[cred.type] ?? cred.type}</span>
                  </td>
                  <td style={cellStyle}>
                    <span style={{ fontSize: 13, color: "#475569", fontFamily: "monospace" }}>
                      {cred.identifier || <span style={{ color: "#94a3b8", fontStyle: "italic" }}>—</span>}
                    </span>
                  </td>
                  <td style={cellStyle}>
                    <StatusBadge status={cred.environment === "production" ? "ACTIVE" : cred.environment === "homologation" ? "DRAFT" : "OFFLINE"} />
                    <span style={{ marginLeft: 8, fontSize: 12, color: "#64748b" }}>{envLabel[cred.environment] ?? cred.environment}</span>
                  </td>
                  <td style={cellStyle}>
                    <span style={{ fontFamily: "monospace", fontSize: 13, color: "#94a3b8", letterSpacing: 2 }}>••••••••</span>
                  </td>
                  <td style={{ ...cellStyle, width: 60 }}>
                    <button
                      onClick={() => setDeleteTarget(cred.id)}
                      style={{ background: "transparent", border: 0, color: "#94a3b8", cursor: "pointer", padding: 6, borderRadius: 8, display: "flex" }}
                      title="Remover credencial"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Modal nova credencial */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nova Credencial" size="md">
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={labelStyle}>Nome *</label>
            <input style={inputStyle} placeholder="Ex: Portal do Governo" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} autoFocus />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={labelStyle}>Tipo *</label>
              <select style={inputStyle} value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                {credentialTypes.map((t) => (
                  <option key={t} value={t}>{typeLabel[t] ?? t}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Ambiente *</label>
              <select style={inputStyle} value={form.environment} onChange={(e) => setForm((f) => ({ ...f, environment: e.target.value as any }))}>
                <option value="development">Desenvolvimento</option>
                <option value="homologation">Homologação</option>
                <option value="production">Produção</option>
              </select>
            </div>
          </div>

          <div>
            <label style={labelStyle}>Identificador (usuário / chave / email)</label>
            <input style={inputStyle} placeholder="Ex: usuario@empresa.com" value={form.identifier} onChange={(e) => setForm((f) => ({ ...f, identifier: e.target.value }))} />
          </div>

          <div>
            <label style={labelStyle}>Valor secreto *</label>
            <div style={{ position: "relative" }}>
              <input
                style={{ ...inputStyle, paddingRight: 44 }}
                type={showValue ? "text" : "password"}
                placeholder="Senha, token, chave..."
                value={form.encryptedValue}
                onChange={(e) => setForm((f) => ({ ...f, encryptedValue: e.target.value }))}
              />
              <button
                type="button"
                onClick={() => setShowValue((v) => !v)}
                style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "transparent", border: 0, cursor: "pointer", color: "#64748b", display: "flex" }}
              >
                {showValue ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p style={{ margin: "6px 0 0", fontSize: 12, color: "#94a3b8" }}>
              O valor será armazenado e nunca exibido após salvar.
            </p>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 4 }}>
            <button style={cancelBtnStyle} onClick={() => setShowModal(false)}>Cancelar</button>
            <button className="primary-button" onClick={handleCreate} disabled={isSaving}>
              {isSaving ? "Salvando..." : "Salvar credencial"}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Remover credencial"
        message="Deseja remover esta credencial permanentemente? Robôs que dependem dela podem falhar."
        confirmLabel="Remover"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}

const labelStyle: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 700, color: "#475569", marginBottom: 6 };
const inputStyle: React.CSSProperties = { width: "100%", height: 44, borderRadius: 10, border: "1px solid #e2e8f0", padding: "0 14px", fontSize: 14, color: "#0f172a", background: "#fff", outline: "none", boxSizing: "border-box" };
const cellStyle: React.CSSProperties = { padding: "14px 20px", fontSize: 14, color: "#334155", verticalAlign: "middle" };
const cancelBtnStyle: React.CSSProperties = { padding: "10px 20px", borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", fontWeight: 600, cursor: "pointer", color: "#475569" };
