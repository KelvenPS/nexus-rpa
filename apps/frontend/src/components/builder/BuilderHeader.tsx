import { Bell, Code2, FlaskConical, Monitor, Pause, Play, Search, Square, Zap } from "lucide-react";
import type { Robot } from "../../types/robot.types";

type BuilderHeaderProps = {
  robot?: Robot | null;
  onViewJson: () => void;
  onSave?: () => void;
  onExecute?: () => void;
  isSaving?: boolean;
  isExecuting?: boolean;
  simulationMode?: boolean;
};

export function BuilderHeader({
  robot,
  onViewJson,
  onSave,
  onExecute,
  isSaving,
  isExecuting,
  simulationMode = true,
}: BuilderHeaderProps) {
  const executeLabel = isExecuting
    ? simulationMode ? "Simulando..." : "Na fila..."
    : simulationMode ? "Simular" : "Executar";

  const ExecuteIcon = simulationMode ? FlaskConical : Zap;

  return (
    <header className="builder-topbar">
      <div className="builder-header-info">
        <p className="breadcrumb">RPA / {robot?.name || "Carregando..."} / Builder</p>
        <div className="builder-title-row">
          <h1>{robot?.name || "Carregando..."}</h1>
          <span className="builder-meta">
            Ambiente: {robot?.environment || "DEV"} • Status: <span className="status-val">{robot?.status || "DRAFT"}</span>
            {isSaving && " • Salvando..."}
          </span>
        </div>
      </div>

      <div className="topbar-actions">
        <div className="search-box">
          <Search size={16} />
          <input placeholder="Buscar ações, fluxos..." />
          <kbd>ctrl k</kbd>
        </div>

        <div className="agent-status">
          <Monitor size={16} />
          <span>Conectado em: SRV-RPA</span>
        </div>

        <button className="notification-btn" title="Notificações">
          <Bell size={18} />
        </button>

        {/* Mode badge */}
        <div
          className="mode-badge"
          title={simulationMode ? "Modo simulação ativo (mude em Configurações)" : "Modo execução real via agent"}
        >
          <ExecuteIcon size={13} />
          <span>{simulationMode ? "Simulação" : "Execução real"}</span>
        </div>

        <button className="secondary-button" onClick={onViewJson} title="Exportar JSON do fluxo atual">
          <Code2 size={15} />
          Ver JSON
        </button>

        {onSave && (
          <button className="secondary-button" onClick={onSave} disabled={isSaving}>
            {isSaving ? "Salvando..." : "Salvar"}
          </button>
        )}

        {onExecute && (
          <button className="primary-button" onClick={onExecute} disabled={isExecuting}>
            <Play size={15} />
            {executeLabel}
          </button>
        )}

        <button className="secondary-button">
          <Pause size={15} />
          Pausar
        </button>

        <button className="danger-button">
          <Square size={14} />
          Interromper
        </button>
      </div>
    </header>
  );
}
