import { useState, useEffect } from "react";
import type { Node } from "@xyflow/react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Copy,
  Lightbulb,
  Play,
  Trash2,
} from "lucide-react";
import type { RpaNodeData } from "../../types/flow.types";
import { credentialsApi, type Credential } from "../../api/credentials.api";

type InspectorTab = "properties" | "execution" | "insights";

type BuilderInspectorProps = {
  selectedNode: Node<RpaNodeData> | undefined;
  onUpdateNode: (nodeId: string, partialData: Partial<RpaNodeData>) => void;
  onDuplicate?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
};

const categoryLabel: Record<string, string> = {
  start: "Início",
  browser: "Navegador",
  control: "Controle",
  desktop: "Desktop",
  data: "Dados",
  file: "Arquivos",
  system: "Sistema",
};

const statusLabel: Record<string, string> = {
  success: "Concluído",
  running: "Executando",
  pending: "Pendente",
  error: "Erro",
};

// ── Shared field components ───────────────────────────────────────────────────

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="field">
      {children}
    </label>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: "text" | "url" | "number";
}) {
  return (
    <FieldLabel>
      <span>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </FieldLabel>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  unit,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  unit?: string;
}) {
  return (
    <FieldLabel>
      <span>
        {label}
        {unit && <small style={{ color: "#94a3b8", marginLeft: 4 }}>({unit})</small>}
      </span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </FieldLabel>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <FieldLabel>
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldLabel>
  );
}

function SegmentedField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="field">
      <span>{label}</span>
      <div className="segmented">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className={value === o.value ? "active" : ""}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function TagsField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [input, setInput] = useState("");

  function addTag() {
    const tag = input.trim().toUpperCase();
    if (tag && !value.includes(tag)) {
      onChange([...value, tag]);
    }
    setInput("");
  }

  function removeTag(tag: string) {
    onChange(value.filter((t) => t !== tag));
  }

  return (
    <div className="field">
      <span>{label}</span>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
          padding: "8px 10px",
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: 8,
          minHeight: 42,
        }}
      >
        {value.map((tag) => (
          <span
            key={tag}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              background: "#e0e7ff",
              color: "#3730a3",
              borderRadius: 6,
              padding: "2px 8px",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#6366f1",
                padding: 0,
                lineHeight: 1,
                fontWeight: 700,
              }}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder={placeholder ?? "Pressione Enter para adicionar"}
          style={{
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 13,
            minWidth: 80,
            flex: 1,
          }}
        />
      </div>
      <small style={{ color: "#94a3b8", fontSize: 11, marginTop: 2 }}>
        Pressione Enter ou vírgula para adicionar
      </small>
    </div>
  );
}

// ── Config editors per actionType ─────────────────────────────────────────────

function patchConfig(
  node: Node<RpaNodeData>,
  onUpdateNode: (id: string, d: Partial<RpaNodeData>) => void,
  patch: Record<string, unknown>
) {
  onUpdateNode(node.id, { config: { ...(node.data.config ?? {}), ...patch } });
}

function ConfigEditor({
  node,
  onUpdateNode,
}: {
  node: Node<RpaNodeData>;
  onUpdateNode: (nodeId: string, partialData: Partial<RpaNodeData>) => void;
}) {
  const cfg = node.data.config ?? {};
  const patch = (p: Record<string, unknown>) => patchConfig(node, onUpdateNode, p);
  const type = node.data.actionType;

  if (type === "control.wait") {
    return (
      <NumberField
        label="Tempo de espera"
        unit="ms"
        value={Number(cfg.milliseconds ?? 1000)}
        onChange={(v) => patch({ milliseconds: v })}
        min={100}
        max={300000}
      />
    );
  }

  if (type === "keyboard.press") {
    return (
      <TextField
        label="Tecla"
        value={String(cfg.key ?? "")}
        onChange={(v) => patch({ key: v.toUpperCase() })}
        placeholder="ex: ENTER, TAB, F1, A"
      />
    );
  }

  if (type === "keyboard.shortcut") {
    return (
      <>
        <TagsField
          label="Teclas"
          value={Array.isArray(cfg.keys) ? (cfg.keys as string[]) : []}
          onChange={(v) => patch({ keys: v })}
          placeholder="ex: CTRL"
        />
        <SegmentedField
          label="Modo"
          value={String(cfg.mode ?? "combination")}
          onChange={(v) => patch({ mode: v })}
          options={[
            { value: "combination", label: "Combinação" },
            { value: "sequence", label: "Sequência" },
          ]}
        />
        <NumberField
          label="Intervalo entre teclas"
          unit="ms"
          value={Number(cfg.intervalMs ?? 100)}
          onChange={(v) => patch({ intervalMs: v })}
          min={0}
          max={5000}
        />
      </>
    );
  }

  if (type === "keyboard.type") {
    return (
      <>
        <FieldLabel>
          <span>Texto para digitar</span>
          <textarea
            value={String(cfg.text ?? "")}
            onChange={(e) => patch({ text: e.target.value })}
            placeholder="Digite o texto aqui..."
            rows={4}
          />
        </FieldLabel>
        <NumberField
          label="Intervalo entre caracteres"
          unit="ms"
          value={Number(cfg.intervalMs ?? 20)}
          onChange={(v) => patch({ intervalMs: v })}
          min={0}
          max={1000}
        />
      </>
    );
  }

  if (type === "mouse.click") {
    return (
      <>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <NumberField
            label="X"
            value={Number(cfg.x ?? 0)}
            onChange={(v) => patch({ x: v })}
          />
          <NumberField
            label="Y"
            value={Number(cfg.y ?? 0)}
            onChange={(v) => patch({ y: v })}
          />
        </div>
        <SelectField
          label="Botão"
          value={String(cfg.button ?? "left")}
          onChange={(v) => patch({ button: v })}
          options={[
            { value: "left", label: "Esquerdo" },
            { value: "right", label: "Direito" },
            { value: "middle", label: "Central" },
          ]}
        />
        <NumberField
          label="Número de cliques"
          value={Number(cfg.clicks ?? 1)}
          onChange={(v) => patch({ clicks: v })}
          min={1}
          max={10}
        />
      </>
    );
  }

  if (type === "window.focus") {
    return (
      <>
        <TextField
          label="Título da janela"
          value={String(cfg.windowTitle ?? "")}
          onChange={(v) => patch({ windowTitle: v })}
          placeholder="ex: SGU, Notepad"
        />
        <SelectField
          label="Modo de busca"
          value={String(cfg.matchMode ?? "contains")}
          onChange={(v) => patch({ matchMode: v })}
          options={[
            { value: "contains", label: "Contém" },
            { value: "exact", label: "Exato" },
            { value: "startsWith", label: "Começa com" },
          ]}
        />
      </>
    );
  }

  if (type === "window.maximize") {
    return (
      <TextField
        label="Título da janela (opcional)"
        value={String(cfg.windowTitle ?? "")}
        onChange={(v) => patch({ windowTitle: v })}
        placeholder="Deixe vazio para usar a janela ativa"
      />
    );
  }

  if (type === "browser.open") {
    return (
      <>
        <TextField
          label="URL"
          type="url"
          value={String(cfg.url ?? "")}
          onChange={(v) => patch({ url: v })}
          placeholder="https://..."
        />
        <SelectField
          label="Navegador"
          value={String(cfg.browser ?? "chromium")}
          onChange={(v) => patch({ browser: v })}
          options={[
            { value: "chromium", label: "Chromium" },
            { value: "firefox", label: "Firefox" },
            { value: "webkit", label: "WebKit (Safari)" },
          ]}
        />
        <SegmentedField
          label="Modo"
          value={cfg.headless ? "headless" : "visible"}
          onChange={(v) => patch({ headless: v === "headless" })}
          options={[
            { value: "visible", label: "Visível" },
            { value: "headless", label: "Headless" },
          ]}
        />
      </>
    );
  }

  if (type === "screenshot.capture") {
    return (
      <>
        <TextField
          label="Nome do arquivo (opcional)"
          value={String(cfg.filename ?? "")}
          onChange={(v) => patch({ filename: v })}
          placeholder="screenshot.png"
        />
        <SelectField
          label="Modo de captura"
          value={String(cfg.mode ?? "screen")}
          onChange={(v) => patch({ mode: v })}
          options={[
            { value: "screen", label: "Tela inteira" },
            { value: "window", label: "Janela ativa" },
            { value: "browser", label: "Navegador" },
          ]}
        />
      </>
    );
  }

  if (type === "system.log") {
    return (
      <>
        <FieldLabel>
          <span>Mensagem</span>
          <textarea
            value={String(cfg.message ?? "")}
            onChange={(e) => patch({ message: e.target.value })}
            placeholder="Mensagem de log..."
            rows={3}
          />
        </FieldLabel>
        <SelectField
          label="Nível"
          value={String(cfg.level ?? "info")}
          onChange={(v) => patch({ level: v })}
          options={[
            { value: "info", label: "Info" },
            { value: "warn", label: "Aviso" },
            { value: "error", label: "Erro" },
          ]}
        />
      </>
    );
  }

  if (type === "data.setVariable") {
    return (
      <>
        <TextField
          label="Nome da variável"
          value={String(cfg.name ?? "")}
          onChange={(v) => patch({ name: v.replace(/\s/g, "_") })}
          placeholder="ex: nomeUsuario, valorTotal"
        />
        <small style={{ color: "#94a3b8", fontSize: 11, marginTop: -6, marginBottom: 4, display: "block" }}>
          Sem espaços. Acesse com {"{{nome}}"} nas próximas ações.
        </small>
        <TextField
          label="Valor"
          value={String(cfg.value ?? "")}
          onChange={(v) => patch({ value: v })}
          placeholder='ex: João ou {{outraVariavel}}'
        />
      </>
    );
  }

  if (type === "control.condition") {
    const operator = String(cfg.operator ?? "equals");
    const hideRight = operator === "isEmpty" || operator === "isNotEmpty";
    return (
      <>
        <TextField
          label="Valor A (esquerda)"
          value={String(cfg.left ?? "")}
          onChange={(v) => patch({ left: v })}
          placeholder='ex: {{variavel}} ou texto fixo'
        />
        <SelectField
          label="Operador"
          value={operator}
          onChange={(v) => patch({ operator: v })}
          options={[
            { value: "equals", label: "É igual a (=)" },
            { value: "notEquals", label: "É diferente de (≠)" },
            { value: "contains", label: "Contém" },
            { value: "isEmpty", label: "Está vazio" },
            { value: "isNotEmpty", label: "Não está vazio" },
            { value: "greaterThan", label: "Maior que (>)" },
            { value: "lessThan", label: "Menor que (<)" },
          ]}
        />
        {!hideRight && (
          <TextField
            label="Valor B (direita)"
            value={String(cfg.right ?? "")}
            onChange={(v) => patch({ right: v })}
            placeholder='ex: {{variavel}} ou valor fixo'
          />
        )}
        <small style={{ color: "#64748b", fontSize: 11, marginTop: 4, display: "block" }}>
          Conecte saídas "true" e "false" a ações diferentes.
        </small>
      </>
    );
  }

  if (type === "start.manual") {
    return (
      <p style={{ color: "#64748b", fontSize: 13, padding: "8px 0" }}>
        Nó de início — não possui configurações.
      </p>
    );
  }

  // Generic fallback: show raw JSON config entries
  const keys = Object.keys(cfg);
  if (keys.length === 0) {
    return (
      <p style={{ color: "#94a3b8", fontSize: 13 }}>
        Esta ação não possui configurações editáveis.
      </p>
    );
  }

  return (
    <>
      {keys.map((k) => {
        const v = cfg[k];
        if (typeof v === "boolean") {
          return (
            <SegmentedField
              key={k}
              label={k}
              value={v ? "true" : "false"}
              onChange={(val) => patch({ [k]: val === "true" })}
              options={[
                { value: "true", label: "Sim" },
                { value: "false", label: "Não" },
              ]}
            />
          );
        }
        if (typeof v === "number") {
          return (
            <NumberField
              key={k}
              label={k}
              value={v}
              onChange={(val) => patch({ [k]: val })}
            />
          );
        }
        return (
          <TextField
            key={k}
            label={k}
            value={String(v ?? "")}
            onChange={(val) => patch({ [k]: val })}
          />
        );
      })}
    </>
  );
}

// ── Main inspector ────────────────────────────────────────────────────────────

export function BuilderInspector({
  selectedNode,
  onUpdateNode,
  onDuplicate,
  onDelete,
}: BuilderInspectorProps) {
  const [tab, setTab] = useState<InspectorTab>("properties");
  const [credentials, setCredentials] = useState<Credential[]>([]);

  useEffect(() => {
    credentialsApi.list().then(setCredentials).catch(() => {});
  }, []);

  if (!selectedNode) {
    return null;
  }

  const data = selectedNode.data;

  return (
    <aside className="inspector-panel premium-inspector">
      {/* Header */}
      <div className="inspector-header">
        <div style={{ flex: 1, minWidth: 0 }}>
          <span className="eyebrow">{data.actionType}</span>
          <h2>{data.title}</h2>
          <p>
            {categoryLabel[data.category] ?? data.category} •{" "}
            <span className={`inspector-status inspector-status-${data.status}`}>
              {statusLabel[data.status] ?? data.status}
            </span>
          </p>
        </div>
        {data.actionType !== "start.manual" && (
          <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
            {onDuplicate && (
              <button
                type="button"
                title="Duplicar ação"
                onClick={() => onDuplicate(selectedNode.id)}
                style={{
                  background: "#f1f5f9", border: "none", borderRadius: 6,
                  padding: "6px 8px", cursor: "pointer", color: "#475569",
                  display: "flex", alignItems: "center",
                }}
              >
                <Copy size={14} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                title="Excluir ação"
                onClick={() => onDelete(selectedNode.id)}
                style={{
                  background: "#fef2f2", border: "none", borderRadius: 6,
                  padding: "6px 8px", cursor: "pointer", color: "#ef4444",
                  display: "flex", alignItems: "center",
                }}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="inspector-tabs">
        <button className={tab === "properties" ? "active" : ""} onClick={() => setTab("properties")}>
          Propriedades
        </button>
        <button className={tab === "execution" ? "active" : ""} onClick={() => setTab("execution")}>
          Execução
        </button>
        <button className={tab === "insights" ? "active" : ""} onClick={() => setTab("insights")}>
          Insights
        </button>
      </div>

      {/* Properties tab */}
      {tab === "properties" && (
        <div className="inspector-tab-content">
          {/* Node name */}
          <label className="field">
            <span>Nome da ação</span>
            <input
              value={data.title}
              onChange={(e) => onUpdateNode(selectedNode.id, { title: e.target.value })}
              placeholder="Nome da ação"
            />
          </label>

          {/* Validation warning */}
          {data.validationError && (
            <div style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 10px",
              background: "#fffbeb", border: "1px solid #fcd34d", borderRadius: 8,
              color: "#92400e", fontSize: 12, marginBottom: 8,
            }}>
              <AlertTriangle size={13} />
              Campos obrigatórios não preenchidos.
            </div>
          )}

          {/* Dynamic config fields */}
          <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 12, marginTop: 4 }}>
            <span
              style={{
                display: "block",
                fontSize: 11,
                fontWeight: 600,
                color: "#94a3b8",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: 10,
              }}
            >
              Configuração
            </span>
            <ConfigEditor node={selectedNode} onUpdateNode={onUpdateNode} />
          </div>

          {/* Meta */}
          <div className="inspector-meta-row" style={{ marginTop: 12 }}>
            <span>Tipo</span>
            <code>{data.actionType}</code>
          </div>
          {data.duration && data.duration !== "aguardando" && (
            <div className="inspector-meta-row">
              <span>Duração</span>
              <code>{data.duration}</code>
            </div>
          )}

          <button className="primary-button full" type="button" style={{ marginTop: 16 }}
            onClick={() => onUpdateNode(selectedNode.id, { title: data.title })}>
            <Play size={14} />
            Aplicar
          </button>
        </div>
      )}

      {/* Execution tab */}
      {tab === "execution" && (
        <div className="inspector-tab-content">
          {/* Credential injection */}
          {data.actionType !== "start.manual" && (
            <div style={{ marginBottom: 12 }}>
              <label className="field">
                <span>Credencial injetada <small style={{ color: "#94a3b8" }}>(opcional)</small></span>
                <select
                  value={String(data.config?.credentialId ?? "")}
                  onChange={(e) =>
                    onUpdateNode(selectedNode.id, {
                      config: { ...(data.config ?? {}), credentialId: e.target.value || undefined },
                    })
                  }
                >
                  <option value="">Nenhuma</option>
                  {credentials.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.type})
                    </option>
                  ))}
                </select>
              </label>
              {!!data.config?.credentialId && (
                <small style={{ color: "#64748b", fontSize: 11 }}>
                  O valor resolvido estará disponível como <code>credentialValue</code> no config.
                </small>
              )}
            </div>
          )}

          <div
            className={`execution-card ${
              data.status === "success" ? "success" : data.status === "error" ? "warning" : ""
            }`}
          >
            <CheckCircle2 size={18} />
            <div>
              <strong>Status atual</strong>
              <span>{statusLabel[data.status] ?? data.status}</span>
            </div>
          </div>

          {data.duration && data.duration !== "aguardando" && (
            <div className="execution-card">
              <Clock3 size={18} />
              <div>
                <strong>Duração desta etapa</strong>
                <span>{data.duration}</span>
              </div>
            </div>
          )}

          {data.retry && (
            <div className="execution-card">
              <AlertTriangle size={18} />
              <div>
                <strong>Retry configurado</strong>
                <span>
                  {data.retry.attempts} tentativas, intervalo {data.retry.intervalMs}ms
                </span>
              </div>
            </div>
          )}

          <div className="execution-log-preview">
            <strong>Configuração atual</strong>
            {data.config && Object.keys(data.config).length > 0 ? (
              Object.entries(data.config).map(([k, v]) => (
                <p key={k}>
                  <b>{k}:</b> {JSON.stringify(v)}
                </p>
              ))
            ) : (
              <p style={{ color: "#94a3b8" }}>Sem configuração.</p>
            )}
          </div>
        </div>
      )}

      {/* Insights tab */}
      {tab === "insights" && (
        <div className="inspector-tab-content">
          <div className="insight-card">
            <Lightbulb size={18} />
            <div>
              <strong>Sugestão</strong>
              <span>
                {data.category === "desktop"
                  ? "Adicione uma validação de janela antes desta etapa para evitar falhas por contexto incorreto."
                  : data.category === "browser"
                  ? "Verifique se a URL está correta e se o Playwright está instalado no agent."
                  : data.category === "control"
                  ? "Considere eventos de espera condicionais ao invés de tempo fixo."
                  : "Documente o propósito desta ação para facilitar manutenção futura."}
              </span>
            </div>
          </div>

          <div className="insight-card">
            <Lightbulb size={18} />
            <div>
              <strong>Estratégia de erro</strong>
              <span>
                {data.onError
                  ? `Em caso de erro: ${data.onError.strategy}`
                  : "Nenhuma estratégia de erro configurada. O fluxo irá parar em caso de falha."}
              </span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
