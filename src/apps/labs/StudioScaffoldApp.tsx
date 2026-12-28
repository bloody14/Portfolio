import { useState } from 'react';
import type { AppId } from '../../data/verified/types.ts';

type StudioId = 'backend-studio' | 'rag-lab' | 'agent-mcp-studio' | 'llm-studio';
type PresentationMode = 'explore' | 'technical';

interface StudioDefinition {
  readonly title: string;
  readonly statusBanner: string;
  readonly exploreSummary: string;
  readonly exploreSteps: readonly string[];
  readonly technicalArchitecture: string;
  readonly technicalFlow: readonly string[];
  readonly tradeoffs: readonly string[];
}

const STUDIO_DEFINITIONS: Readonly<Record<StudioId, StudioDefinition>> = {
  'backend-studio': {
    title: 'Backend & System Design Studio',
    statusBanner: 'Navigation Scaffold Ready — Full Interactive Modules Arrive in Task 01.5',
    exploreSummary:
      'See how modern web apps safely check permissions, remember frequent answers quickly with caching, and store reliable records without slowing down.',
    exploreSteps: ['Visitor Request', 'Permission & Validation', 'Fast Cache Lookup', 'Database Storage'],
    technicalArchitecture:
      'Contract-first FastAPI / Express service boundaries, server-side RBAC, Redis cache-aside TTL/invalidation, PostgreSQL indexing, and DLQ worker retries.',
    technicalFlow: [
      'REST / OpenAPI 3.1 contract validation (Zod / Pydantic strict schemas)',
      'Access & refresh token rotation separated from untrusted frontend state',
      'Producer -> Async Queue -> Worker exponential backoff -> Dead-Letter Queue'
    ],
    tradeoffs: [
      'Educational visualization only in V1: no live backend server or database attached in Release 1.',
      'Strict separation keeps static portfolio routes fast, cacheable, and independently deployable.'
    ]
  },
  'rag-lab': {
    title: 'RAG Studio',
    statusBanner: 'Navigation Scaffold Ready — Full Retrieval & Eval Workbench Arrives in Task 01.5',
    exploreSummary:
      'Learn how AI searches verified documents step by step so answers cite real sources instead of guessing from memory.',
    exploreSteps: ['Verified Docs', 'Split into Chunks', 'Match Meanings & Keywords', 'Cite Sources'],
    technicalArchitecture:
      'Document ingestion hashing, recursive boundary chunking, hybrid BM25 lexical + dense embedding retrieval merged via Reciprocal Rank Fusion (RRF), and IR evaluation.',
    technicalFlow: [
      'ACL & verification pre-filter before retrieval indexing',
      'Deterministic hybrid scoring + cross-encoder reranking concept',
      'Grounded context packing inside strict XML source delimiters (Recall@K, MRR, nDCG@K)'
    ],
    tradeoffs: [
      'All client demonstrations strictly label simulated/local computation vs external live inference.',
      'Never mixes unverified or draft portfolio records into retrieval indexes.'
    ]
  },
  'agent-mcp-studio': {
    title: 'Agent Lab',
    statusBanner: 'Navigation Scaffold Ready — Full Tool-Boundary & MCP Trace Arrives in Task 01.5',
    exploreSummary:
      'Understand how an AI assistant uses strictly approved tools with human checkpoints rather than having unlimited control.',
    exploreSteps: ['Goal Received', 'Pick Approved Tool', 'Validate Arguments', 'Confirm Safe Action'],
    technicalArchitecture:
      'Explicit allowlisted MCP Host <-> Client <-> Server boundaries, JSON-RPC capability scoping, Zod strict argument parsing, and human-in-the-loop approval gates.',
    technicalFlow: [
      'Model proposes structured tool call; runtime checks allowlist outside the prompt',
      'Untrusted retrieved or tool-response data sanitized & bounded by byte/step caps',
      'Consequential actions require explicit user confirmation before execution'
    ],
    tradeoffs: [
      'Simulated workflow trace: zero autonomous external network or shell tool execution.',
      'Prompt text alone is never relied upon as an authorization control.'
    ]
  },
  'llm-studio': {
    title: 'LLM & Model Lab',
    statusBanner: 'Navigation Scaffold Ready — Interactive VRAM & Quantization Calculator Arrives in Task 01.5',
    exploreSummary:
      'Discover why language models vary in memory size, response speed, and hardware cost—and how compression helps them run efficiently.',
    exploreSteps: ['Break Text into Tokens', 'Load Compressed Weights', 'Process Context Window', 'Generate Reply'],
    technicalArchitecture:
      'Transformer prefill (compute-bound) vs decode (HBM bandwidth-bound), GQA KV-cache sizing, PTQ quantization (FP8, INT4, GGUF), LoRA/QLoRA selection, and LLMOps eval gates.',
    technicalFlow: [
      'Exact architecture-aware weight & KV-cache memory sizing formulas',
      'Continuous batching, PagedAttention & latency metrics (TTFT vs TPOT)',
      'Offline golden dataset CI regression checks and cost guardrails'
    ],
    tradeoffs: [
      'Uses deterministic math & educational diagrams—zero fabricated GPU benchmark numbers.',
      'Distinguishes exact weight/KV formulas from configurable runtime activation reserves.'
    ]
  }
};

function StudioScaffold({
  studioId,
  onOpenApp
}: {
  readonly studioId: StudioId;
  readonly onOpenApp?: ((id: AppId) => void) | undefined;
}) {
  const [mode, setMode] = useState<PresentationMode>('explore');
  const def = STUDIO_DEFINITIONS[studioId];

  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-2.5">
        <div role="tablist" aria-label="Presentation Level" className="flex gap-1.5">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'explore'}
            onClick={() => setMode('explore')}
            className={`rounded-[var(--radius-control)] border px-3 py-1.5 font-mono text-xs font-bold ${
              mode === 'explore'
                ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
            }`}
          >
            Explore Mode (Plain Guide)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'technical'}
            onClick={() => setMode('technical')}
            className={`rounded-[var(--radius-control)] border px-3 py-1.5 font-mono text-xs font-bold ${
              mode === 'technical'
                ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
            }`}
          >
            Technical Mode
          </button>
        </div>

        <span className="font-mono text-[11px] font-semibold text-[var(--color-terracotta-text)]">
          Task 01.5 Preview
        </span>
      </div>

      {mode === 'explore' ? (
        <section aria-label="Explore Mode Explanation" className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--color-ink-primary)]">{def.title}</h2>
          <p className="text-sm leading-relaxed text-[var(--color-ink-primary)]">{def.exploreSummary}</p>

          <div className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/70 p-3">
            <p className="mb-2 font-mono text-[11px] font-bold uppercase text-[var(--color-teal-primary)]">
              How It Works Step-by-Step
            </p>
            <div className="grid gap-2 sm:grid-cols-4">
              {def.exploreSteps.map((step, idx) => (
                <div
                  key={step}
                  className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-2 text-center"
                >
                  <span className="block font-mono text-[10px] font-bold text-[var(--color-ink-secondary)]">
                    Step {idx + 1}
                  </span>
                  <span className="mt-0.5 block text-xs font-bold text-[var(--color-ink-primary)]">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section aria-label="Technical Mode Architecture" className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--color-ink-primary)]">{def.title} — Architecture</h2>
          <p className="rounded-[var(--radius-control)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-3 font-mono text-xs leading-relaxed text-[var(--color-ink-primary)]">
            {def.technicalArchitecture}
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3">
              <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">Execution Flow</p>
              <ul className="mt-1.5 space-y-1 text-xs text-[var(--color-ink-primary)]">
                {def.technicalFlow.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3">
              <p className="font-mono text-xs font-bold text-[var(--color-terracotta-text)]">Scope & Tradeoffs</p>
              <ul className="mt-1.5 space-y-1 text-xs text-[var(--color-ink-primary)]">
                {def.tradeoffs.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-subtle)] px-3 py-2">
        <span className="font-mono text-[11px] font-semibold text-[var(--color-ink-primary)]">{def.statusBanner}</span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onOpenApp?.('projects')}
            className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2.5 py-1 font-mono text-xs font-semibold"
          >
            Projects
          </button>
          <button
            type="button"
            onClick={() => onOpenApp?.('about')}
            className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-2.5 py-1 font-mono text-xs font-semibold"
          >
            Back to Finder
          </button>
        </div>
      </div>
    </div>
  );
}

export function BackendStudioApp({ onOpenApp }: { readonly onOpenApp?: ((id: AppId) => void) | undefined }) {
  return <StudioScaffold studioId="backend-studio" onOpenApp={onOpenApp} />;
}

export function RagStudioApp({ onOpenApp }: { readonly onOpenApp?: ((id: AppId) => void) | undefined }) {
  return <StudioScaffold studioId="rag-lab" onOpenApp={onOpenApp} />;
}

export function AgentLabApp({ onOpenApp }: { readonly onOpenApp?: ((id: AppId) => void) | undefined }) {
  return <StudioScaffold studioId="agent-mcp-studio" onOpenApp={onOpenApp} />;
}

export function LlmStudioApp({ onOpenApp }: { readonly onOpenApp?: ((id: AppId) => void) | undefined }) {
  return <StudioScaffold studioId="llm-studio" onOpenApp={onOpenApp} />;
}
