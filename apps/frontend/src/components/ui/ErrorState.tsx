import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div style={{
      background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 16,
      padding: "20px 24px", display: "flex", alignItems: "center", gap: 14,
    }}>
      <AlertCircle size={22} style={{ color: "#b91c1c", flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <strong style={{ display: "block", color: "#991b1b", marginBottom: 2, fontSize: 14 }}>Erro ao carregar</strong>
        <span style={{ color: "#b91c1c", fontSize: 13 }}>{message}</span>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
            background: "#fff", border: "1px solid #fca5a5", borderRadius: 8,
            color: "#991b1b", fontSize: 13, fontWeight: 600, cursor: "pointer",
          }}
        >
          <RefreshCw size={14} /> Tentar novamente
        </button>
      )}
    </div>
  );
}
