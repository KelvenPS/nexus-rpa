import {
    Background,
    Controls,
    MiniMap,
    ReactFlow,
    useEdgesState,
    useNodesState,
  } from "@xyflow/react";
  import "@xyflow/react/dist/style.css";
  import {
    Monitor,
    Pause,
    Play,
    Search,
    Square,
  } from "lucide-react";
  import { initialEdges, initialNodes } from "../data/mockFlow";
  
  export function BuilderPage() {
    const [nodes, , onNodesChange] = useNodesState(initialNodes);
    const [edges, , onEdgesChange] = useEdgesState(initialEdges);
  
    return (
      <div className="builder-page">
        <header className="builder-topbar">
          <div>
            <p className="breadcrumb">RPA / Valorização de Guias / Builder</p>
            <h1>RPA - Valorização de Guias</h1>
          </div>
  
          <div className="topbar-actions">
            <div className="search-box">
              <Search size={18} />
              <input placeholder="Buscar ações, fluxos, variáveis..." />
              <kbd>Ctrl K</kbd>
            </div>
  
            <div className="agent-status">
              <Monitor size={18} />
              <span>Conectado em: SRV-RPA</span>
            </div>
  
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
  
        <div className="builder-layout">
          <section className="builder-canvas">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              fitView
            >
              <Background />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </section>
  
          <aside className="inspector-panel">
            <div className="inspector-header">
              <div>
                <span className="eyebrow">#SGU20PRD</span>
                <h2>Pressionar teclas de atalho</h2>
                <p>Ação do grupo: SGU PRD</p>
              </div>
            </div>
  
            <label className="field">
              <span>Nome da ação</span>
              <input value="Pressionar teclas de atalho" readOnly />
            </label>
  
            <label className="field">
              <span>Descrição</span>
              <textarea
                value="Executa uma combinação de teclas no ambiente ativo."
                readOnly
              />
            </label>
  
            <div className="field">
              <span>Teclas de atalho</span>
              <div className="chips">
                <button>CTRL</button>
                <button>ALT</button>
                <button>G</button>
                <button>+</button>
              </div>
            </div>
  
            <div className="field">
              <span>Tipo de entrada</span>
              <div className="segmented">
                <button className="active">Combinação</button>
                <button>Sequência</button>
              </div>
            </div>
  
            <label className="field">
              <span>Intervalo entre teclas</span>
              <input value="100 ms" readOnly />
            </label>
  
            <div className="execution-summary">
              <strong>Opções de execução</strong>
              <p>Timeout: 30s • Tentativas: 3 • Em erro: parar</p>
            </div>
  
            <button className="secondary-button full">Testar ação</button>
            <button className="primary-button full">Salvar</button>
          </aside>
        </div>
      </div>
    );
  }