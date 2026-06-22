import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Bot, KeyRound, Mail, AlertTriangle } from "lucide-react";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Credenciais inválidas. Verifique seus dados.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="brand-logo">
            <Bot size={28} />
          </div>
          <h1>Nexus RPA</h1>
          <p>Faça login para gerenciar suas automações</p>
        </div>

        {error && (
          <div className="login-error">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">E-mail corporativo</label>
            <div className="input-icon-wrapper">
              <Mail size={18} className="input-icon" />
              <input
                id="email"
                type="email"
                placeholder="admin@nexusrpa.local"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Senha</label>
            <div className="input-icon-wrapper">
              <KeyRound size={18} className="input-icon" />
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <button
            type="submit"
            className="primary-button login-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Autenticando..." : "Entrar na plataforma"}
          </button>
        </form>
      </div>

      <style>{`
        .login-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0f172a;
          color: #f8fafc;
          font-family: Inter, sans-serif;
          padding: 20px;
        }

        .login-card {
          width: 100%;
          max-width: 440px;
          background: #1e293b;
          border: 1px solid #334155;
          border-radius: 24px;
          padding: 40px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }

        .login-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .brand-logo {
          width: 54px;
          height: 54px;
          border-radius: 16px;
          background: #1455ff;
          color: #ffffff;
          display: grid;
          place-items: center;
          margin: 0 auto 16px;
          box-shadow: 0 0 30px rgba(20, 85, 255, 0.4);
        }

        .login-header h1 {
          font-size: 28px;
          font-weight: 800;
          margin: 0 0 8px;
          letter-spacing: -0.03em;
        }

        .login-header p {
          color: #94a3b8;
          font-size: 14px;
          margin: 0;
        }

        .login-error {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          color: #f87171;
          padding: 12px 16px;
          border-radius: 12px;
          font-size: 14px;
          margin-bottom: 24px;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-size: 13px;
          font-weight: 600;
          color: #94a3b8;
        }

        .input-icon-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 14px;
          color: #64748b;
        }

        .input-icon-wrapper input {
          width: 100%;
          height: 48px;
          background: #0f172a;
          border: 1px solid #334155;
          border-radius: 12px;
          padding: 0 16px 0 44px;
          color: #f8fafc;
          font-size: 15px;
          outline: none;
          transition: border-color 0.2s;
        }

        .input-icon-wrapper input:focus {
          border-color: #1455ff;
        }

        .login-button {
          height: 48px;
          justify-content: center;
          font-size: 15px;
          margin-top: 10px;
        }
      `}</style>
    </div>
  );
}
