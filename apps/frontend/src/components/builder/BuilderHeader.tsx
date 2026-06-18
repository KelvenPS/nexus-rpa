import { Code2, Monitor, Pause, Play, Search, Square } from "lucide-react";
import type { Robot } from "../../types/robot.types";

type BuilderHeaderProps = {
  robot?: Robot | null;
  onViewJson: () => void;
  onSave?: () => void;
  onExecute?: () => void;
  isSaving?: boolean;
  isExecuting?: boolean;
};

export function BuilderHeader({ robot, onViewJson, onSave, onExecute, isSaving, isExecuting }: BuilderHeaderProps) {
  return (
    <header className="builder-topbar">
      <div>
        <p className="breadcrumb">RPA / {robot?.name || "Carregando..."} / Builder</p>
        <h1>{robot?.name || "Carregando..."}</h1>
        <span className="builder-meta">
          Ambiente: {robot?.environment || "DEV"} • Status: {robot?.status || "DRAFT"} 
          {isSaving && " • Salvando..."}
        </span>
      </div>

      <div className="topbar-actions">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Buscar ações, fluxos..." />
          <kbd>Ctrl K</kbd>
        </div>

        <div className="agent-status">
          <Monitor size={18} />
          <span>Conectado em: SRV-RPA</span>
        </div>

        <button className="secondary-button" onClick={onViewJson} title="Exportar JSON do fluxo atual">
          <Code2 size={16} />
          Ver JSON
        </button>

        {onSave && (
          <button className="secondary-button" onClick={onSave} disabled={isSaving}>
            {isSaving ? "Salvando..." : "Salvar"}
          </button>
        )}

        <button className="primary-button">
          <Play size={18} />
          Executar
        </button>

        <button className="secondary-button">
          <Pause size={18} />
          Pausar
        </button>

        <button className="danger-button">
          <Square size={16} />
          Interromper
        </button>
      </div>
    </header>
  );
}
