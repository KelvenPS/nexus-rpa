import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Info,
  Loader2,
  XCircle,
} from "lucide-react";
import { Modal } from "./Modal";
import { executionsApi, type Execution, type ExecutionLog } from "../../api/executions.api";
import { StatusBadge } from "./StatusBadge";

// ── Types ─────────────────────────────────────────────────────────────────────

interface NodeGroup {
  nodeId: string | undefined;
  nodeTitle: string | undefined;
  actionType: string | undefined;
  logs: ExecutionLog[];
  finalStatus: "SUCCESS" | "ERROR" | "WARNING" | "INFO";
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function groupByNode(logs: ExecutionLog[]): NodeGroup[] {
  const map = new Map<string, NodeGroup>();
  const order: string[] = [];

  for (const log of logs) {
    const key = log.nodeId ?? `__ungrouped_${log.id}`;
    if (!map.has(key)) {
      map.set(key, {
        nodeId: log.nodeId,
        nodeTitle: log.nodeTitle,
        actionType: log.actionType,
        logs: [],
        finalStatus: "INFO",
      });
      order.push(key);
    }
    const g = map.get(key)!;
    g.logs.push(log);
    if (log.status === "ERROR") g.finalStatus = "ERROR";
    else if (log.status === "WARNING" && g.finalStatus !== "ERROR") g.finalStatus = "WARNING";
    else if (log.status === "SUCCESS" && g.finalStatus === "INFO") g.finalStatus = "SUCCESS";
  }

  return order.map((k) => map.get(k)!);
}

const statusColor: Record<string, string> = {
  SUCCESS: "#16a34a",
  ERROR:   "#dc2626",
  WARNING: "#d97706",
  INFO:    "#2563eb",
};

const statusBg: Record<string, string> = {
  SUCCESS: "#f0fdf4",
  ERROR:   "#fef2f2",
  WARNING: "#fffbeb",
  INFO:    "#eff6ff",
};

function StatusIcon({ status, size = 16 }: { status: string; size?: number }) {
  switch (status) {
    case "SUCCESS": return <CheckCircle2 size={size} style={{ color: statusColor.SUCCESS }} />;
    case "ERROR":   return <XCircle size={size} style={{ color: statusColor.ERROR }} />;
    case "WARNING": return <AlertTriangle size={size} style={{ color: statusColor.WARNING }} />;
    default:        return <Info size={size} style={{ color: statusColor.INFO }} />;
  }
}

function formatMs(ms?: number) {
  if (ms == null) return null;
  return ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${ms}ms`;
}

function formatTime(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("pt-BR", { hour12: false });
}

// ── Node row component ────────────────────────────────────────────────────────

function NodeRow({ group }: { group: NodeGroup }) {
  const [expanded, setExpanded] = useState(group.finalStatus === "ERROR");
  const lastDuration = group.logs.filter((l) => l.durationMs).pop()?.durationMs;

  return (
    <div
      style={{
        border: `1px solid ${statusColor[group.finalStatus]}33`,
        borderRadius: 12,
        overflow: "hidden",
        marginBottom: 8,
      }}
    >
      {/* Header row */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: 10,
          padding: "10px 14px", background: statusBg[group.finalStatus],
          border: 0, cursor: "pointer", textAlign: "left",
        }}
      >
        {expanded ? <ChevronDown size={14} style={{ color: "#94a3b8" }} /> : <ChevronRight size={14} style={{ color: "#94a3b8" }} />}
        <StatusIcon status={group.finalStatus} size={14} />
        <span style={{ fontWeight: 600, fontSize: 14, color: "#0f172a", flex: 1 }}>
          {group.nodeTitle ?? group.actionType ?? "Geral"}
        </span>
        {group.actionType && (
          <code style={{ fontSize: 11, color: "#64748b", background: "#f1f5f9", padding: "2px 6px", borderRadius: 4 }}>
            {group.actionType}
          </code>
        )}
        {lastDuration != null && (
          <span style={{ fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 4 }}>
            <Clock size={11} /> {formatMs(lastDuration)}
          </span>
        )}
      </button>

      {/* Log entries */}
      {expanded && (
        <div style={{ padding: "8px 14px", background: "#ffffff", display: "flex", flexDirection: "column", gap: 4 }}>
          {group.logs.map((log) => (
            <div
              key={log.id}
              style={{
                display: "flex", alignItems: "flex-start", gap: 8, padding: "6px 0",
                borderBottom: "1px solid #f8fafc",
              }}
            >
              <StatusIcon status={log.status} size={13} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 13, color: "#0f172a", wordBreak: "break-word" }}>
                  {log.message}
                </p>
                {(log as any).inputJson && (
                  <details style={{ marginTop: 4 }}>
                    <summary style={{ fontSize: 11, color: "#94a3b8", cursor: "pointer" }}>input</summary>
                    <pre style={{ fontSize: 11, color: "#475569", background: "#f8fafc", padding: 8, borderRadius: 6, overflow: "auto", maxHeight: 140, marginTop: 4 }}>
                      {JSON.stringify((log as any).inputJson, null, 2)}
                    </pre>
                  </details>
                )}
                {(log as any).outputJson && (
                  <details style={{ marginTop: 2 }}>
                    <summary style={{ fontSize: 11, color: "#94a3b8", cursor: "pointer" }}>output</summary>
                    <pre style={{ fontSize: 11, color: "#475569", background: "#f8fafc", padding: 8, borderRadius: 6, overflow: "auto", maxHeight: 140, marginTop: 4 }}>
                      {JSON.stringify((log as any).outputJson, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
              <span style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap", flexShrink: 0 }}>
                {formatTime(log.createdAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface ExecutionDetailModalProps {
  executionId: string | null;
  onClose: () => void;
}

export function ExecutionDetailModal({ executionId, onClose }: ExecutionDetailModalProps) {
  const [execution, setExecution] = useState<Execution | null>(null);
  const [logs, setLogs] = useState<ExecutionLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!executionId) return;
    setIsLoading(true);
    Promise.all([
      executionsApi.getExecution(executionId),
      executionsApi.getLogs(executionId),
    ]).then(([exec, logData]) => {
      setExecution(exec);
      setLogs(logData);
    }).catch(() => {}).finally(() => setIsLoading(false));
  }, [executionId]);

  const groups = groupByNode(logs);
  const totalMs = execution?.durationMs;

  return (
    <Modal isOpen={!!executionId} onClose={onClose} title="Detalhe da execução" size="lg">
      {isLoading && (
        <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
          <Loader2 size={28} style={{ animation: "spin 1s linear infinite", color: "#6366f1" }} />
        </div>
      )}

      {!isLoading && execution && (
        <>
          {/* Summary bar */}
          <div style={{
            display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 20,
            padding: "12px 16px", background: "#f8fafc", borderRadius: 12,
            border: "1px solid #f1f5f9",
          }}>
            <div>
              <span style={{ fontSize: 11, color: "#94a3b8", display: "block" }}>Status</span>
              <StatusBadge status={execution.status} />
            </div>
            <div>
              <span style={{ fontSize: 11, color: "#94a3b8", display: "block" }}>Agent</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{execution.agentName ?? "—"}</span>
            </div>
            <div>
              <span style={{ fontSize: 11, color: "#94a3b8", display: "block" }}>Início</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{formatTime(execution.startedAt)}</span>
            </div>
            {totalMs != null && (
              <div>
                <span style={{ fontSize: 11, color: "#94a3b8", display: "block" }}>Duração total</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{formatMs(totalMs)}</span>
              </div>
            )}
            {execution.errorMessage && (
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 11, color: "#94a3b8", display: "block" }}>Erro</span>
                <span style={{ fontSize: 13, color: "#dc2626", fontWeight: 600 }}>{execution.errorMessage}</span>
              </div>
            )}
          </div>

          {/* Timeline */}
          <div style={{ maxHeight: "60vh", overflow: "auto" }}>
            {groups.length === 0 && (
              <p style={{ color: "#94a3b8", fontSize: 14, textAlign: "center", padding: 24 }}>
                Nenhum log registrado para esta execução.
              </p>
            )}
            {groups.map((g, i) => (
              <NodeRow key={i} group={g} />
            ))}
          </div>
        </>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </Modal>
  );
}
