export type ConceptVisualKind =
  | 'neural_net'
  | 'transformer_attention'
  | 'rag_pipeline'
  | 'agent_orchestration'
  | 'backend_lifecycle'
  | 'ml_pipeline'
  | 'devops_cicd';

interface ConceptVisualMeta {
  readonly title: string;
  readonly caption: string;
  readonly stages: readonly string[];
}

const CONCEPT_META: Readonly<Record<ConceptVisualKind, ConceptVisualMeta>> = {
  neural_net: {
    title: 'Feedforward & Deep Representation Flow',
    caption: 'Input tensor -> Weighted linear projections + activations -> Backpropagation loss gradients.',
    stages: ['Input x', 'Linear + Norm', 'Non-linear f(x)', 'Loss & ∇W']
  },
  transformer_attention: {
    title: 'Scaled Dot-Product Causal Self-Attention',
    caption: 'Q/K similarity scores scaled by 1/√d_k, causally masked for autoregressive decoding.',
    stages: ['Token + Pos', 'Q, K, V Proj', 'Mask & Softmax', 'KV Cache Out']
  },
  rag_pipeline: {
    title: 'Hybrid RAG Retrieval & Grounded Generation',
    caption: 'Query normalization -> BM25 + Vector RRF fusion -> Reranking -> Grounded XML prompt.',
    stages: ['Query + Split', 'BM25 + Dense', 'RRF & Rerank', 'Cited Answer']
  },
  agent_orchestration: {
    title: 'Bounded ReAct & MCP Agent Loop',
    caption: 'Plan -> Allowlisted tool schema validation (Zod) -> Observe -> Human-in-the-loop gate.',
    stages: ['User Goal', 'Plan Step', 'Validated Tool', 'Final Answer']
  },
  backend_lifecycle: {
    title: 'Backend API Request & Persistence Lifecycle',
    caption: 'TLS -> Middleware & JWT/RBAC -> Schema check -> Redis cache / ACID PostgreSQL.',
    stages: ['Auth & RBAC', 'Validate DTO', 'Cache / SQL', 'Structured JSON']
  },
  ml_pipeline: {
    title: 'Tabular ML & Conformal Calibration Flow',
    caption: 'Split & features -> GBDT / Quantile training -> CV validation -> Prediction intervals.',
    stages: ['Feature Prep', 'GBDT / QPSO', 'Cross-Val', 'Calibrated Out']
  },
  devops_cicd: {
    title: 'DevOps Basics & CI/CD Delivery Pipeline',
    caption: 'Git commit -> Pytest / Typecheck / Build -> Docker image -> Nginx proxy + Health checks.',
    stages: ['Git + Lint', 'Pytest Suite', 'Docker Build', 'Nginx + Logs']
  }
};

export function ConceptVisualCard({ kind }: { readonly kind: ConceptVisualKind }) {
  const meta = CONCEPT_META[kind];

  return (
    <figure className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3 shadow-[1px_1px_0px_#2B2723]">
      <figcaption className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-bold text-[var(--color-teal-primary)]">{meta.title}</span>
        <span className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--color-ink-secondary)]">
          Concept Diagram
        </span>
      </figcaption>

      <div className="mt-2 overflow-x-auto pb-1">
        {kind === 'neural_net' ? (
          <svg
            viewBox="0 0 360 88"
            className="h-20 w-full min-w-[260px]"
            role="img"
            aria-label="Neural network architecture layers diagram"
          >
            {[22, 44, 66].map((y1) =>
              [18, 36, 54, 72].map((y2) => (
                <line
                  key={`a-${y1}-${y2}`}
                  x1="46"
                  y1={y1}
                  x2="136"
                  y2={y2}
                  stroke="#C9BFAB"
                  strokeWidth="1.2"
                />
              ))
            )}
            {[18, 36, 54, 72].map((y1) =>
              [26, 62].map((y2) => (
                <line
                  key={`b-${y1}-${y2}`}
                  x1="136"
                  y1={y1}
                  x2="232"
                  y2={y2}
                  stroke="#6BA6AB"
                  strokeWidth="1.2"
                />
              ))
            )}
            {[26, 62].map((y1) => (
              <line key={`c-${y1}`} x1="232" y1={y1} x2="318" y2="44" stroke="#1F6E75" strokeWidth="1.6" />
            ))}
            {[22, 44, 66].map((y) => (
              <circle key={`in-${y}`} cx="46" cy={y} r="7" fill="#FAF6ED" stroke="#2B2723" strokeWidth="1.5" />
            ))}
            {[18, 36, 54, 72].map((y) => (
              <circle key={`h1-${y}`} cx="136" cy={y} r="7" fill="#D8ECEB" stroke="#2B2723" strokeWidth="1.5" />
            ))}
            {[26, 62].map((y) => (
              <circle key={`h2-${y}`} cx="232" cy={y} r="7" fill="#F7E8C4" stroke="#2B2723" strokeWidth="1.5" />
            ))}
            <circle cx="318" cy="44" r="8" fill="#E6B85C" stroke="#2B2723" strokeWidth="1.6" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 360 66"
            className="h-16 w-full min-w-[280px]"
            role="img"
            aria-label={`${meta.title} stages diagram`}
          >
            {meta.stages.map((label, idx) => {
              const x = 6 + idx * 90;
              const isLast = idx === meta.stages.length - 1;
              return (
                <g key={label}>
                  <rect
                    x={x}
                    y="10"
                    width="78"
                    height="36"
                    rx="5"
                    fill={idx === 0 ? '#FAF6ED' : idx % 2 === 1 ? '#D8ECEB' : '#F7E8C4'}
                    stroke="#2B2723"
                    strokeWidth="1.5"
                  />
                  <text
                    x={x + 39}
                    y="32"
                    textAnchor="middle"
                    fill="#1D1E1C"
                    fontSize="9.5"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="700"
                  >
                    {label}
                  </text>
                  {!isLast ? (
                    <path
                      d={`M${x + 79} 28 H${x + 89}`}
                      stroke="#1F6E75"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  ) : null}
                </g>
              );
            })}
          </svg>
        )}
      </div>

      <p className="mt-1 text-[11px] leading-snug text-[var(--color-ink-secondary)]">{meta.caption}</p>
    </figure>
  );
}
