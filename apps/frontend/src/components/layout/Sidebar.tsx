import {
  Activity,
  Bot,
  FileText,
  KeyRound,
  Server,
  Settings,
  LayoutDashboard,
  LogOut
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";

export function Sidebar() {
  const { user, logout } = useAuth();

  // Obter as iniciais do nome do usuário
  const getInitials = (name?: string) => {
    if (!name) return "RX";
    const parts = name.split(" ");
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Bot size={22} />
        </div>
        <span>Nexus RPA</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink 
          to="/dashboard" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink 
          to="/robots" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <Bot size={20} />
          <span>Robôs</span>
        </NavLink>

        <NavLink 
          to="/executions" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <Activity size={20} />
          <span>Execuções</span>
        </NavLink>

        <NavLink 
          to="/logs" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <FileText size={20} />
          <span>Logs</span>
        </NavLink>

        <NavLink 
          to="/credentials" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <KeyRound size={20} />
          <span>Credenciais</span>
        </NavLink>

        <NavLink 
          to="/agents" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <Server size={20} />
          <span>Agents</span>
        </NavLink>

        <NavLink 
          to="/settings" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <Settings size={20} />
          <span>Configurações</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer" style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="user-card">
          <div className="avatar">{getInitials(user?.name)}</div>
          <div style={{ flex: 1, overflow: "hidden" }}>
            <strong style={{ whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>
              {user?.name || "Administrador"}
            </strong>
            <span style={{ fontSize: 12 }}>{user?.role === "ADMIN" ? "Administrador" : user?.role || "Operador"}</span>
          </div>
        </div>

        <button 
          onClick={logout} 
          className="nav-item logout-button" 
          style={{ 
            background: "transparent", 
            border: 0, 
            width: "100%", 
            textAlign: "left", 
            padding: "0 14px", 
            color: "#ef4444", 
            display: "flex", 
            alignItems: "center", 
            gap: 12, 
            cursor: "pointer",
            height: 46,
            borderRadius: 14
          }}
        >
          <LogOut size={20} />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
}