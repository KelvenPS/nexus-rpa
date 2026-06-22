import { MousePointer2, Plus } from "lucide-react";

interface BuilderEmptyStateProps {
  isEmptyCanvas: boolean;
  onActionClick: () => void;
}

export function BuilderEmptyState({ isEmptyCanvas, onActionClick }: BuilderEmptyStateProps) {
  return (
    <div className="builder-empty-card">
      <div className="empty-card-icon-container">
        <MousePointer2 size={24} className="empty-card-icon" />
      </div>
      
      <h3>
        {isEmptyCanvas ? "Nenhum fluxo criado ainda" : "Nenhuma ação selecionada"}
      </h3>
      
      <p>
        {isEmptyCanvas 
          ? "Adicione a primeira ação para começar seu robô." 
          : "Clique em uma ação no canvas para editar suas propriedades."}
      </p>

      <button className="primary-button" onClick={onActionClick}>
        <Plus size={16} />
        <span>{isEmptyCanvas ? "Começar fluxo" : "Adicionar ação"}</span>
      </button>
    </div>
  );
}
