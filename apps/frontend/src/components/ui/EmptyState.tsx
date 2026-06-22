interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div style={{
      background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 24,
      padding: "60px 40px", textAlign: "center", color: "#64748b",
      boxShadow: "0 4px 6px -1px rgba(0,0,0,0.04)",
    }}>
      <div style={{ color: "#94a3b8", display: "flex", justifyContent: "center", marginBottom: 16 }}>{icon}</div>
      <h3 style={{ margin: "0 0 8px", color: "#0f172a", fontSize: 17, fontWeight: 700 }}>{title}</h3>
      <p style={{ margin: "0 0 24px", fontSize: 14, lineHeight: 1.6, maxWidth: 400, marginLeft: "auto", marginRight: "auto" }}>{description}</p>
      {action}
    </div>
  );
}
