import { useEffect, useState } from "react";
import { Settings, Shield, Bell, Key } from "lucide-react";
import { settingsApi, type AppSettings } from "../api/settings.api";
import { LoadingState } from "../components/ui/LoadingState";
import { ErrorState } from "../components/ui/ErrorState";
import { useToast } from "../components/ui/Toast";

type Tab = "general" | "notifications" | "security" | "apikeys";

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("general");
  const [settings, setSettings] = useState<AppSettings>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await settingsApi.get();
        setSettings(data ?? {});
      } catch {
        setError("Não foi possível carregar as configurações.");
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = await settingsApi.update(settings);
      setSettings(updated ?? settings);
      toast.success("Configurações salvas com sucesso.");
    } catch {
      toast.error("Não foi possível salvar as configurações.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <LoadingState message="Carregando configurações..." />;

  return (
    <>
      <header className="topbar">
        <div>
          <p className="breadcrumb">RPA / Configurações</p>
          <h1>Configurações Gerais</h1>
        </div>
      </header>

      {error && (
        <div style={{ marginBottom: 24 }}>
          <ErrorState message={error} />
        </div>
      )}

      <section className="settings-container">
        <aside className="settings-sidebar">
          {([
            { id: "general", icon: <Settings size={18} />, label: "Geral" },
            { id: "notifications", icon: <Bell size={18} />, label: "Notificações" },
            { id: "security", icon: <Shield size={18} />, label: "Segurança e Acesso" },
            { id: "apikeys", icon: <Key size={18} />, label: "Chaves de API" },
          ] as { id: Tab; icon: React.ReactNode; label: string }[]).map((t) => (
            <button
              key={t.id}
              className={`settings-tab${activeTab === t.id ? " active" : ""}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </aside>

        <main className="settings-content">
          {activeTab === "general" && (
            <div className="settings-section">
              <h2>Configurações da Plataforma</h2>
              <p className="section-desc">Gerencie o comportamento geral da interface Nexus RPA.</p>

              <div className="settings-form">
                <div className="settings-group">
                  <label>Nome da Organização</label>
                  <input
                    type="text"
                    className="settings-input"
                    placeholder="Ex: Empresa XPTO"
                    value={settings.orgName ?? ""}
                    onChange={(e) => setSettings((s) => ({ ...s, orgName: e.target.value }))}
                  />
                </div>

                <div className="settings-group">
                  <label>Fuso Horário Padrão</label>
                  <select
                    className="settings-select"
                    value={settings.timezone ?? "America/Sao_Paulo"}
                    onChange={(e) => setSettings((s) => ({ ...s, timezone: e.target.value }))}
                  >
                    <option value="America/Sao_Paulo">Brasília (GMT-3)</option>
                    <option value="America/New_York">Eastern Time (GMT-5)</option>
                    <option value="UTC">Universal Time (UTC)</option>
                    <option value="Europe/Lisbon">Lisboa (GMT+1)</option>
                  </select>
                </div>

                <div className="settings-toggle-row">
                  <div>
                    <strong>Modo de Simulação Ativo</strong>
                    <p>Executa robôs de forma simulada com logs artificiais passo a passo.</p>
                  </div>
                  <button
                    onClick={() => setSettings((s) => ({ ...s, simulationMode: !s.simulationMode }))}
                    style={{
                      width: 52, height: 28, borderRadius: 999, border: "none", cursor: "pointer",
                      background: settings.simulationMode ? "#1455ff" : "#e2e8f0",
                      transition: "background 0.2s", position: "relative", flexShrink: 0,
                    }}
                  >
                    <span style={{
                      position: "absolute", top: 4, left: settings.simulationMode ? 28 : 4,
                      width: 20, height: 20, borderRadius: "50%", background: "#fff",
                      transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    }} />
                  </button>
                </div>

                <div className="settings-toggle-row">
                  <div>
                    <strong>Captura de Tela Automática</strong>
                    <p>Tira screenshots automáticas em caso de falha de algum nó.</p>
                  </div>
                  <button
                    onClick={() => setSettings((s) => ({ ...s, autoScreenshot: !s.autoScreenshot }))}
                    style={{
                      width: 52, height: 28, borderRadius: 999, border: "none", cursor: "pointer",
                      background: settings.autoScreenshot ? "#1455ff" : "#e2e8f0",
                      transition: "background 0.2s", position: "relative", flexShrink: 0,
                    }}
                  >
                    <span style={{
                      position: "absolute", top: 4, left: settings.autoScreenshot ? 28 : 4,
                      width: 20, height: 20, borderRadius: "50%", background: "#fff",
                      transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    }} />
                  </button>
                </div>

                <button
                  className="primary-button"
                  style={{ width: "fit-content", marginTop: 8 }}
                  onClick={handleSave}
                  disabled={isSaving}
                >
                  {isSaving ? "Salvando..." : "Salvar configurações"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="settings-section">
              <h2>Notificações</h2>
              <p className="section-desc">Configure como deseja ser notificado sobre eventos da plataforma.</p>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 14, padding: 24, color: "#64748b", fontSize: 14 }}>
                Em breve: configurações de notificações por e-mail e webhook.
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="settings-section">
              <h2>Segurança e Acesso</h2>
              <p className="section-desc">Gerencie sessões e permissões de acesso.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={infoRowStyle}>
                  <span style={infoLabelStyle}>Usuário atual</span>
                  <strong style={infoValueStyle}>Administrador</strong>
                </div>
                <div style={infoRowStyle}>
                  <span style={infoLabelStyle}>Perfil</span>
                  <strong style={infoValueStyle}>ADMIN</strong>
                </div>
                <div style={infoRowStyle}>
                  <span style={infoLabelStyle}>Sessão ativa</span>
                  <strong style={{ ...infoValueStyle, color: "#15803d" }}>Autenticado</strong>
                </div>
              </div>
            </div>
          )}

          {activeTab === "apikeys" && (
            <div className="settings-section">
              <h2>Chaves de API</h2>
              <p className="section-desc">Tokens para integração com sistemas externos.</p>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 14, padding: 24, color: "#64748b", fontSize: 14 }}>
                Em breve: você poderá criar tokens para integrar o Nexus RPA com sistemas externos via API REST.
              </div>
            </div>
          )}
        </main>
      </section>

      <style>{`
        .settings-container {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 28px;
          overflow: hidden;
          box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05);
          display: flex;
          min-height: 500px;
        }

        .settings-sidebar {
          width: 240px;
          border-right: 1px solid #e2e8f0;
          background: #f8fafc;
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex-shrink: 0;
        }

        .settings-tab {
          height: 44px;
          border-radius: 12px;
          border: 0;
          background: transparent;
          padding: 0 14px;
          display: flex;
          align-items: center;
          gap: 12px;
          font-weight: 600;
          color: #64748b;
          cursor: pointer;
          width: 100%;
          text-align: left;
          transition: all 0.2s;
          font-size: 14px;
        }

        .settings-tab:hover { background: #f1f5f9; }
        .settings-tab.active { background: #eff6ff; color: #1455ff; }

        .settings-content { flex: 1; padding: 40px; }

        .settings-section h2 { font-size: 20px; font-weight: 800; margin: 0 0 6px; color: #0f172a; }
        .section-desc { font-size: 14px; color: #64748b; margin: 0 0 32px; }

        .settings-form { display: flex; flex-direction: column; gap: 24px; max-width: 500px; }

        .settings-group { display: flex; flex-direction: column; gap: 8px; }
        .settings-group label { font-size: 13.5px; font-weight: 700; color: #475569; }

        .settings-input, .settings-select {
          height: 46px; border-radius: 12px; border: 1px solid #e2e8f0;
          padding: 0 16px; outline: none; font-size: 14.5px; color: #0f172a; background: #fff;
          width: 100%; box-sizing: border-box;
        }

        .settings-input:focus, .settings-select:focus { border-color: #1455ff; }

        .settings-toggle-row {
          display: flex; justify-content: space-between; align-items: center;
          padding: 16px 0; border-top: 1px solid #f1f5f9;
        }

        .settings-toggle-row strong { display: block; font-size: 14.5px; color: #0f172a; margin-bottom: 4px; }
        .settings-toggle-row p { margin: 0; font-size: 13px; color: #64748b; line-height: 1.4; }
      `}</style>
    </>
  );
}

const infoRowStyle: React.CSSProperties = { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px", background: "#f8fafc", borderRadius: 12, border: "1px solid #f1f5f9" };
const infoLabelStyle: React.CSSProperties = { fontSize: 13, color: "#64748b" };
const infoValueStyle: React.CSSProperties = { fontSize: 14, color: "#0f172a" };
