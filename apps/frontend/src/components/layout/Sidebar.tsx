import {
    Activity,
    Bot,
    FileText,
    KeyRound,
    Server,
    Settings,
  } from "lucide-react";
  import { NavLink } from "react-router-dom";
  
  export function Sidebar() {
    return (
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Bot size={22} />
          </div>
          <span>Nexus RPA</span>
        </div>
  
        <nav className="sidebar-nav">
          <NavLink to="/robots" className="nav-item">
            <Bot size={20} />
            <span>Robôs</span>
          </NavLink>
  
          <a className="nav-item">
            <Activity size={20} />
            <span>Execuções</span>
          </a>
  
          <a className="nav-item">
            <FileText size={20} />
            <span>Logs</span>
          </a>
  
          <a className="nav-item">
            <KeyRound size={20} />
            <span>Credenciais</span>
          </a>
  
          <a className="nav-item">
            <Server size={20} />
            <span>Ambientes</span>
          </a>
  
          <a className="nav-item">
            <Settings size={20} />
            <span>Configurações</span>
          </a>
        </nav>
  
        <div className="user-card">
          <div className="avatar">UM</div>
          <div>
            <strong>Unimed Patos</strong>
            <span>Administrador</span>
          </div>
        </div>
      </aside>
    );
  }