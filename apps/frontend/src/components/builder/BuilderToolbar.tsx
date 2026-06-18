import {
  BoxSelect,
  Hand,
  Maximize2,
  MousePointer2,
  Move,
  Plus,
  ZoomIn,
} from "lucide-react";

type BuilderToolbarProps = {
  onAddAction: () => void;
};

export function BuilderToolbar({ onAddAction }: BuilderToolbarProps) {
  const tools = [
    { label: "Selecionar", icon: MousePointer2, active: true, onClick: undefined },
    { label: "Mover canvas", icon: Hand, onClick: undefined },
    { label: "Conectar ações", icon: Move, onClick: undefined },
    { label: "Adicionar ação", icon: Plus, onClick: onAddAction },
    { label: "Adicionar grupo", icon: BoxSelect, onClick: undefined },
    { label: "Zoom", icon: ZoomIn, onClick: undefined },
    { label: "Ajustar tela", icon: Maximize2, onClick: undefined },
  ];

  return (
    <div className="builder-toolbar">
      {tools.map((tool) => {
        const Icon = tool.icon;

        return (
          <button
            className={tool.active ? "active" : ""}
            key={tool.label}
            title={tool.label}
            onClick={tool.onClick}
          >
            <Icon size={18} />
          </button>
        );
      })}
    </div>
  );
}