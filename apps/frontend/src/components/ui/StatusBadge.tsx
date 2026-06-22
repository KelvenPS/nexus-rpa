type StatusKey =
  | "ACTIVE" | "INACTIVE" | "DRAFT"
  | "ONLINE" | "OFFLINE" | "BUSY"
  | "RUNNING" | "SUCCESS" | "ERROR" | "CANCELLED" | "QUEUED"
  | "PUBLISHED" | "ARCHIVED";

const config: Record<StatusKey, { label: string; bg: string; color: string }> = {
  ACTIVE:    { label: "Ativo",       bg: "#ecfdf5", color: "#047857" },
  INACTIVE:  { label: "Inativo",     bg: "#f1f5f9", color: "#64748b" },
  DRAFT:     { label: "Rascunho",    bg: "#fffbeb", color: "#b45309" },
  ONLINE:    { label: "Online",      bg: "#ecfdf5", color: "#047857" },
  OFFLINE:   { label: "Offline",     bg: "#f1f5f9", color: "#64748b" },
  BUSY:      { label: "Ocupado",     bg: "#fffbeb", color: "#b45309" },
  RUNNING:   { label: "Executando",  bg: "#dbeafe", color: "#1d4ed8" },
  SUCCESS:   { label: "Sucesso",     bg: "#dcfce7", color: "#15803d" },
  ERROR:     { label: "Erro",        bg: "#fee2e2", color: "#b91c1c" },
  CANCELLED: { label: "Cancelado",   bg: "#fef3c7", color: "#b45309" },
  QUEUED:    { label: "Na fila",     bg: "#f0f9ff", color: "#0369a1" },
  PUBLISHED: { label: "Publicado",   bg: "#f0fdf4", color: "#15803d" },
  ARCHIVED:  { label: "Arquivado",   bg: "#f1f5f9", color: "#64748b" },
};

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const c = config[status as StatusKey] ?? { label: status, bg: "#f1f5f9", color: "#64748b" };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      padding: "4px 10px", borderRadius: 999,
      fontSize: 12, fontWeight: 700,
      background: c.bg, color: c.color,
    }}>
      {c.label}
    </span>
  );
}
