import { useState } from "react";
import type { Node } from "@xyflow/react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Lightbulb,
  MousePointer,
  Play,
} from "lucide-react";
import type { RpaNodeData } from "../../data/mockFlow";

type InspectorTab = "properties" | "execution" | "insights";

type BuilderInspectorProps = {
  selectedNode: Node<RpaNodeData> | undefined;
  onUpdateNode: (nodeId: string, partialData: Partial<RpaNodeData>) => void;
};

const categoryLabel: Record<string, string> = {
  start: "Início",
  browser: "Navegador",
  control: "Controle de fluxo",
  desktop: "Desktop",
  data: "Dados",
  file: "Arquivos",
};

const statusLabel: Record<string, string> = {
  success: "Concluído",
  running: "Executando",
  pending: "Pendente",
  error: "Erro",
};

const onErrorLabel: Record<string, string> = {
  stop: "Parar",
  continue: "Continuar",
  retry: "Tentar novamente",
  go_to_node: "Ir para nó",
};

export function BuilderInspector({
  selectedNode,
  onUpdateNode,
}: BuilderInspectorProps) {
  const [tab, setTab] = useState<InspectorTab>("properties");

  // Estado vazio — nenhum nó selecionado
  if (!selectedNode) {
    return (
      <aside className="inspector-panel premium-inspector">
        <div className="inspector-empty">
          <MousePointer size={32} />
          <strong>Nenhuma ação selecionada</strong>
          <span>Clique em um nó no canvas para visualizar e editar suas propriedades.</span>
        </div>
      </aside>
    );
  }

  const data = selectedNode.data;

  function handleFieldChange(field: keyof RpaNodeData, value: string) {
    onUpdateNode(selectedNode.id, { [field]: value });
  }

  // Extrai teclas de atalho se for ação de teclado
  const shortcutKeys =
    data.config?.keys != null && Array.isArray(data.config.keys)
      ? (data.config.keys as string[])
      : null;

  const singleKey =
    typeof data.config?.key === "string" ? data.config.key : null;

  return (
    <aside className="inspector-panel premium-inspector">
      {/* Cabeçalho */}
      <div className="inspector-header">
        <div>
          <span className="eyebrow">#{selectedNode.id}</span>
          <h2>{data.title}</h2>
          <p>
            {categoryLabel[data.category] ?? data.category} •{" "}
            <span className={`inspector-status inspector-status-${data.status}`}>
              {statusLabel[data.status] ?? data.status}
            </span>
          </p>
        </div>
      </div>

      {/* Abas */}
      <div className="inspector-tabs">
        <button
          className={tab === "properties" ? "active" : ""}
          onClick={() => setTab("properties")}
        >
          Propriedades
        </button>
        <button
          className={tab === "execution" ? "active" : ""}
          onClick={() => setTab("execution")}
        >
          Execução
        </button>
        <button
          className={tab === "insights" ? "active" : ""}
          onClick={() => setTab("insights")}
        >
          Insights
        </button>
      </div>

      {/* Aba: Propriedades */}
      {tab === "properties" && (
        <div className="inspector-tab-content">
          <label className="field">
            <span>Nome da ação</span>
            <input
              value={data.title}
              onChange={(e) => handleFieldChange("title", e.target.value)}
              placeholder="Nome da ação"
            />
          </label>

          <label className="field">
            <span>Subtítulo</span>
            <input
              value={data.subtitle}
              onChange={(e) => handleFieldChange("subtitle", e.target.value)}
              placeholder="Subtítulo"
            />
          </label>

          <label className="field">
            <span>Descrição</span>
            <textarea
              value={data.description ?? ""}
              onChange={(e) => handleFieldChange("description", e.target.value)}
              placeholder="Descreva o que esta ação faz..."
            />
          </label>

          {/* Campo de teclas de atalho */}
          {shortcutKeys && (
            <div className="field">
              <span>Teclas de atalho</span>
              <div className="chips">
                {shortcutKeys.map((key) => (
                  <button key={key} type="button">{key}</button>
                ))}
                <button type="button">+</button>
              </div>
            </div>
          )}

          {/* Campo de tecla simples */}
          {singleKey && !shortcutKeys && (
            <label className="field">
              <span>Tecla</span>
              <input value={singleKey} readOnly />
            </label>
          )}

          {/* Modo de entrada (atalho) */}
          {shortcutKeys && (
            <div className="field">
              <span>Tipo de entrada</span>
              <div className="segmented">
                <button className={data.config?.mode === "combination" ? "active" : ""}>
                  Combinação
                </button>
                <button className={data.config?.mode === "sequence" ? "active" : ""}>
                  Sequência
                </button>
              </div>
            </div>
          )}

          {/* Intervalo (atalho) */}
          {data.config?.intervalMs != null && (
            <label className="field">
              <span>Intervalo entre teclas</span>
              <input value={`${data.config.intervalMs as number} ms`} readOnly />
            </label>
          )}

          {/* URL (browser) */}
          {typeof data.config?.url === "string" && data.actionType === "browser.open" && (
            <label className="field">
              <span>URL</span>
              <input
                value={data.config.url as string}
                onChange={(e) =>
                  onUpdateNode(selectedNode.id, {
                    config: { ...data.config, url: e.target.value },
                  })
                }
                placeholder="https://..."
              />
            </label>
          )}

          {/* Tempo de espera (control.wait) */}
          {data.actionType === "control.wait" && data.config?.milliseconds != null && (
            <label className="field">
              <span>Tempo de espera (ms)</span>
              <input
                type="number"
                value={data.config.milliseconds as number}
                onChange={(e) =>
                  onUpdateNode(selectedNode.id, {
                    config: { ...data.config, milliseconds: Number(e.target.value) },
                  })
                }
              />
            </label>
          )}

          {/* Tipo da ação */}
          <div className="inspector-meta-row">
            <span>Tipo</span>
            <code>{data.actionType}</code>
          </div>

          {/* Duração */}
          {data.duration && (
            <div className="inspector-meta-row">
              <span>Duração</span>
              <code>{data.duration}</code>
            </div>
          )}

          {/* Opções de execução */}
          <div className="execution-summary">
            <strong>Opções de execução</strong>
            <p>
              {data.retry
                ? `Tentativas: ${data.retry.attempts} • Intervalo: ${data.retry.intervalMs}ms`
                : "Sem retry configurado"}
              {data.onError ? ` • Em erro: ${onErrorLabel[data.onError.strategy] ?? data.onError.strategy}` : ""}
            </p>
          </div>

          <button className="secondary-button full" type="button">
            <Play size={16} />
            Testar ação
          </button>

          <button className="primary-button full" type="button">
            Salvar
          </button>
        </div>
      )}

      {/* Aba: Execução */}
      {tab === "execution" && (
        <div className="inspector-tab-content">
          <div className={`execution-card ${data.status === "success" ? "success" : data.status === "error" ? "warning" : ""}`}>
            <CheckCircle2 size={18} />
            <div>
              <strong>Status atual</strong>
              <span>{statusLabel[data.status] ?? data.status}</span>
            </div>
          </div>

          {data.duration && (
            <div className="execution-card">
              <Clock3 size={18} />
              <div>
                <strong>Tempo desta etapa</strong>
                <span>{data.duration}</span>
              </div>
            </div>
          )}

          {data.retry && (
            <div className="execution-card">
              <AlertTriangle size={18} />
              <div>
                <strong>Configuração de retry</strong>
                <span>
                  {data.retry.attempts} tentativas com intervalo de{" "}
                  {data.retry.intervalMs}ms
                </span>
              </div>
            </div>
          )}

          {data.onError && (
            <div className="execution-card warning">
              <AlertTriangle size={18} />
              <div>
                <strong>Em caso de erro</strong>
                <span>{onErrorLabel[data.onError.strategy] ?? data.onError.strategy}</span>
              </div>
            </div>
          )}

          <div className="execution-log-preview">
            <strong>Tipo da ação</strong>
            <p>{data.actionType}</p>
            {data.config && Object.keys(data.config).length > 0 && (
              <>
                <strong style={{ marginTop: 12, display: "block" }}>Configuração</strong>
                {Object.entries(data.config).map(([k, v]) => (
                  <p key={k}>
                    <b>{k}:</b> {JSON.stringify(v)}
                  </p>
                ))}
              </>
            )}
          </div>
        </div>
      )}

      {/* Aba: Insights */}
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
                  ? "Verifique se a URL está correta e se o navegador padrão está configurado."
                  : data.category === "control"
                  ? "Considere usar eventos de espera condicionais ao invés de tempo fixo."
                  : "Documente o propósito desta ação para facilitar manutenção futura."}
              </span>
            </div>
          </div>

          <div className="insight-card">
            <Lightbulb size={18} />
            <div>
              <strong>Oportunidade de melhoria</strong>
              <span>
                Agrupe ações relacionadas em um subfluxo para melhorar a legibilidade do canvas.
              </span>
            </div>
          </div>

          <div className="automation-score">
            <span>Score da automação</span>
            <strong>94/100</strong>
            <p>Baixo risco e boa previsibilidade.</p>
          </div>
        </div>
      )}
    </aside>
  );
}