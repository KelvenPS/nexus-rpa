import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { AppShell } from "./components/layout/AppShell";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { RobotsPage } from "./pages/RobotsPage";
import { BuilderPage } from "./pages/BuilderPage";
import { ExecutionsPage } from "./pages/ExecutionsPage";
import { LogsPage } from "./pages/LogsPage";
import { CredentialsPage } from "./pages/CredentialsPage";
import { AgentsPage } from "./pages/AgentsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { ToastProvider } from "./components/ui/Toast";
import "./App.css";
import "./styles/builder.css";

function App() {
  return (
    <ToastProvider>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rota pública de login */}
          <Route path="/login" element={<LoginPage />} />

          {/* Rotas protegidas dentro do layout AppShell */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/robots" element={<RobotsPage />} />
              <Route path="/robots/:robotId/builder" element={<BuilderPage />} />
              <Route path="/executions" element={<ExecutionsPage />} />
              <Route path="/logs" element={<LogsPage />} />
              <Route path="/credentials" element={<CredentialsPage />} />
              <Route path="/agents" element={<AgentsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Fallback de redirecionamento */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </ToastProvider>
  );
}

export default App;
export { App };