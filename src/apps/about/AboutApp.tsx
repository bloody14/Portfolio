import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';
import type { AppId } from '../../data/verified/types.ts';

export interface AboutAppProps {
  readonly onOpenApp?: (id: AppId) => void;
  readonly onOpenContact?: () => void;
}

const CAPABILITY_GROUPS = [
  {
    title: 'Backend & Systems',
    badge: 'bg-[var(--color-teal-tint)]',
    items: ['Python & FastAPI', 'Node.js / Express / TS', 'PostgreSQL & MongoDB', 'Redis Caching & Queues', 'JWT, RBAC & SSE/WS']
  },
  {
    title: 'AI / ML / RAG & MCP',
    badge: 'bg-[var(--color-sage-tint)]',
    items: ['Transformers & LLMs', 'Hybrid RAG & Reranking', 'Tool-Calling Agents', 'MCP Security Boundaries', 'Retrieval & Eval Metrics']
  },
  {
    title: 'Infra & Verification',
    badge: 'bg-[var(--color-ochre-tint)]',
    items: ['Docker Multi-Stage', 'GitHub Actions & OIDC', 'AWS S3 + CloudFront', 'Vitest & Playwright', 'CSP & Defense-in-Depth']
  }
] as const;

export function AboutApp({ onOpenApp, onOpenContact }: AboutAppProps) {
  return (
    <div className="space-y-5">
      <section className="rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-4 shadow-[var(--shadow-hard-sm)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
            {PORTFOLIO_FOUNDATION.roleFocus}
          </span>
          <span className="font-mono text-xs font-semibold text-[var(--color-terracotta-text)]">
            Owner Bio Pending Verification
          </span>
        </div>

        <h2 className="mt-3 text-2xl font-bold tracking-tight text-[var(--color-ink-primary)]">
          {PORTFOLIO_FOUNDATION.productName}
        </h2>
        <p className="mt-1 font-mono text-sm font-semibold text-[var(--color-teal-primary)]">
          {PORTFOLIO_FOUNDATION.tagline}
        </p>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-ink-primary)]">
          An interactive workstation built to communicate software engineering depth, backend system design, and
          production-conscious AI engineering without hidden claims or fabricated demos.
        </p>
      </section>

      <section aria-label="Action Shortcuts" className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => onOpenApp?.('projects')}
          className="rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-3.5 py-2 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          Open Project Studio
        </button>
        <button
          type="button"
          onClick={() => onOpenApp?.('terminal')}
          className="rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-3.5 py-2 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          Launch Terminal
        </button>
        <button
          type="button"
          onClick={() => onOpenApp?.('resume')}
          className="rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-3.5 py-2 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          View Resume Status
        </button>
        <button
          type="button"
          onClick={() => onOpenContact?.()}
          className="rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3.5 py-2 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          Contact & Links
        </button>
      </section>

      <section aria-label="Core Engineering Stack" className="grid gap-3 sm:grid-cols-3">
        {CAPABILITY_GROUPS.map((group) => (
          <div
            key={group.title}
            className="rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3"
          >
            <h3 className={`inline-block rounded-[4px] border border-[var(--color-border-strong)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] ${group.badge}`}>
              {group.title}
            </h3>
            <ul className="mt-2.5 space-y-1 text-xs font-medium text-[var(--color-ink-primary)]">
              {group.items.map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--color-border-strong)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="rounded-[var(--radius-control)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-subtle)] p-3">
        <p className="font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
          Status: {PORTFOLIO_FOUNDATION.canonicalOriginNotice}
        </p>
      </section>
    </div>
  );
}
