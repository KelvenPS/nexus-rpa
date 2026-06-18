import {
    Bot,
    CircleCheck,
    Monitor,
    Play,
    Search,
  } from "lucide-react";
  import { Link } from "react-router-dom";
  
  const robots = [
    {
      id: "rpa-valorizacao-guias",
      name: "RPA - Valorização de Guias",
      description: "Automatiza a valorização e exportação de guias no sistema SGU.",
      status: "Ativo",
      environment: "Produção",
      lastExecution: "Sucesso",
      agent: "SRV-RPA",
      version: "1.0.0",
    },
  ];
  
  export function RobotsPage() {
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
              <input placeholder="Buscar robôs, fluxos, execuções..." />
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
          </div>
        </header>
  
        <section className="hero-card">
          <div>
            <span className="badge">MVP online</span>
            <h2>Construa, execute e monitore robôs RPA em tempo real.</h2>
            <p>
              Plataforma visual para criar fluxos de automação com ações de
              navegador, desktop, arquivos, dados e integrações.
            </p>
          </div>
  
          <div className="hero-stats">
            <div>
              <strong>1</strong>
              <span>Robô cadastrado</span>
            </div>
            <div>
              <strong>0</strong>
              <span>Execuções hoje</span>
            </div>
            <div>
              <strong>Online</strong>
              <span>Status da plataforma</span>
            </div>
          </div>
        </section>
  
        <section className="section-header">
          <div>
            <h2>Meus robôs</h2>
            <p>Gerencie os fluxos de automação disponíveis.</p>
          </div>
  
          <button className="secondary-button">Novo robô</button>
        </section>
  
        <section className="robots-grid">
          {robots.map((robot) => (
            <article className="robot-card" key={robot.id}>
              <div className="robot-card-header">
                <div className="robot-icon">
                  <Bot size={24} />
                </div>
  
                <div>
                  <h3>{robot.name}</h3>
                  <p>{robot.description}</p>
                </div>
  
                <span className="status-pill">{robot.status}</span>
              </div>
  
              <div className="robot-info-grid">
                <div>
                  <span>Ambiente</span>
                  <strong>{robot.environment}</strong>
                </div>
  
                <div>
                  <span>Agent</span>
                  <strong>{robot.agent}</strong>
                </div>
  
                <div>
                  <span>Última execução</span>
                  <strong className="success-text">
                    <CircleCheck size={16} />
                    {robot.lastExecution}
                  </strong>
                </div>
  
                <div>
                  <span>Versão</span>
                  <strong>{robot.version}</strong>
                </div>
              </div>
  
              <div className="robot-card-footer">
                <Link
                  className="secondary-button"
                  to={`/robots/${robot.id}/builder`}
                >
                  Abrir builder
                </Link>
  
                <button className="primary-button small">
                  <Play size={16} />
                  Executar
                </button>
              </div>
            </article>
          ))}
        </section>
      </>
    );
  }