import { useState, useMemo, useEffect } from "react";
import {
  Clock,
  File,
  Globe,
  Keyboard,
  Maximize2,
  Search,
  Target,
  X,
  Zap,
} from "lucide-react";
import {
  actionCategories,
} from "../../data/actionCatalog";
import { actionsApi, type ActionCatalogEntry } from "../../api/actions.api";

type FilterTab = "Mais usadas" | "Recentes" | "Favoritas";

type ActionLibraryModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction: (action: any) => void;
};

const filterTabs: FilterTab[] = ["Mais usadas", "Recentes", "Favoritas"];

const iconMap: Record<string, React.ElementType> = {
  globe: Globe,
  clock: Clock,
  keyboard: Keyboard,
  target: Target,
  maximize: Maximize2,
  file: File,
};

function getIcon(iconName: string) {
  return iconMap[iconName] ?? Zap;
}

export function ActionLibraryModal({
  isOpen,
  onClose,
  onSelectAction,
}: ActionLibraryModalProps) {
  const [search, setSearch] = useState("");
  const [catalog, setCatalog] = useState<ActionCatalogEntry[]>([]);
  const [filterTab, setFilterTab] = useState<FilterTab>("Mais usadas");
  const [activeCategory, setActiveCategory] = useState<string | "Todas">("Todas");
  const [hoveredAction, setHoveredAction] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      actionsApi.getActions()
        .then(setCatalog)
        .catch((err) => console.error("Erro ao carregar catálogo de ações", err));
    }
  }, [isOpen]);

  const filteredActions = useMemo(() => {
    return catalog.filter((action) => {
      const matchesSearch =
        search.trim() === "" ||
        action.title.toLowerCase().includes(search.toLowerCase()) ||
        action.description.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        activeCategory === "Todas" || action.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory, catalog]);

  if (!isOpen) return null;

  function handleSelect(action: ActionCatalogEntry) {
    onSelectAction(action);
    setSearch("");
    setActiveCategory("Todas");
    setFilterTab("Mais usadas");
  }

  return (
    <div className="action-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="action-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="action-modal-header">
          <div>
            <h2>Criar ação</h2>
            <p>Selecione uma ação para adicionar ao fluxo</p>
          </div>
          <button className="action-modal-close" onClick={onClose} aria-label="Fechar modal">
            <X size={20} />
          </button>
        </div>

        {/* Busca */}
        <div className="action-modal-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Buscar ações..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch("")}>
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filtros de frequência */}
        <div className="action-modal-filters">
          {filterTabs.map((tab) => (
            <button
              key={tab}
              className={filterTab === tab ? "active" : ""}
              onClick={() => setFilterTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="action-modal-body">
          {/* Categorias */}
          <aside className="action-categories">
            <span className="categories-label">Categorias</span>
            <button
              className={activeCategory === "Todas" ? "active" : ""}
              onClick={() => setActiveCategory("Todas")}
            >
              Todas
            </button>
            {actionCategories.map((cat) => (
              <button
                key={cat}
                className={activeCategory === cat ? "active" : ""}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </aside>

          {/* Lista de ações */}
          <div className="action-list">
            {filteredActions.length === 0 ? (
              <div className="action-list-empty">
                <Zap size={32} />
                <strong>Nenhuma ação encontrada</strong>
                <span>Tente outros termos ou remova os filtros</span>
              </div>
            ) : (
              filteredActions.map((action) => {
                const Icon = getIcon(action.icon);
                const isHovered = hoveredAction === action.id;

                return (
                  <button
                    key={action.id}
                    className={`action-card ${isHovered ? "hovered" : ""}`}
                    onMouseEnter={() => setHoveredAction(action.id)}
                    onMouseLeave={() => setHoveredAction(null)}
                    onClick={() => handleSelect(action)}
                    title={action.description}
                  >
                    <div className="action-card-icon">
                      <Icon size={18} />
                    </div>
                    <div className="action-card-info">
                      <strong>{action.title}</strong>
                      <span>{action.description}</span>
                    </div>
                    <span className="action-card-category">{action.category}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Rodapé */}
        <div className="action-modal-footer">
          <button className="secondary-button" onClick={onClose}>
            Cancelar
          </button>
          <span className="action-count">
            {filteredActions.length} ação{filteredActions.length !== 1 ? "ões" : ""} disponível{filteredActions.length !== 1 ? "is" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}
