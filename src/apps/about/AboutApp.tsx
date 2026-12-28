import { useState } from 'react';
import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';
import type { AppId } from '../../data/verified/types.ts';
import {
  AppGlyphIcon,
  ContactMailIcon,
  DesktopFolderIcon,
  DottedPortraitPlaceholder
} from '../../components/icons/OsIcons.tsx';

export interface AboutAppProps {
  readonly onOpenApp?: (id: AppId) => void;
  readonly onOpenContact?: () => void;
}

type FinderSection = 'overview' | 'backend' | 'ai-stack';

const SECTION_DETAILS: Readonly<
  Record<
    FinderSection,
    {
      readonly title: string;
      readonly subtitle: string;
      readonly bullets: readonly string[];
    }
  >
> = {
  overview: {
    title: 'Portfolio',
    subtitle: 'AI Engineer with Backend & Software Development Foundations',
    bullets: [
      'Desktop-first architecture built cleanly with React 19, Vite 8 & TypeScript 6.',
      'Recruiter focus: production backend APIs, system design, RAG pipelines & MCP safety.',
      'Owner bio, education & verified case studies publish cleanly once supplied.'
    ]
  },
  backend: {
    title: 'Backend & Systems',
    subtitle: 'API Engineering, Data Persistence & Reliability',
    bullets: [
      'Python / FastAPI & Node.js / Express / TypeScript service design',
      'PostgreSQL schema & indexing, MongoDB modeling, Redis caching & queues',
      'JWT & RBAC server-side authorization, SSE/WebSockets & Docker CI/CD'
    ]
  },
  'ai-stack': {
    title: 'AI, RAG & MCP',
    subtitle: 'Applied GenAI & Security Boundaries',
    bullets: [
      'Transformers, tokenization, embeddings & architecture-aware VRAM sizing',
      'Chunking, hybrid BM25 + dense vector retrieval, reranking & IR eval metrics',
      'Tool-calling agents, allowlisted MCP permissions & prompt-injection containment'
    ]
  }
};

export function AboutApp({ onOpenApp, onOpenContact }: AboutAppProps) {
  const [section, setSection] = useState<FinderSection>('overview');
  const active = SECTION_DETAILS[section];

  return (
    <div className="flex h-full min-h-[340px] flex-col sm:flex-row">
      <aside
        aria-label="Finder Sidebar"
        className="flex shrink-0 flex-col gap-3 border-b border-[var(--color-border-strong)] bg-[#EFE8D8]/75 p-3 sm:w-40 sm:border-r sm:border-b-0"
      >
        <div className="flex flex-col items-center gap-1.5 rounded-[var(--radius-control)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-2 text-center">
          <DottedPortraitPlaceholder className="h-20 w-20" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)]">
            Owner Photo Slot
          </span>
        </div>

        <nav aria-label="Finder Places" className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setSection('overview')}
            className={`flex items-center gap-2 rounded-[5px] px-2 py-1.5 text-left font-sans text-xs font-semibold transition-colors ${
              section === 'overview'
                ? 'bg-[var(--color-surface-paper)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                : 'text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)]/70'
            }`}
          >
            <AppGlyphIcon appId="about" className="h-4 w-4 shrink-0" />
            <span>Overview</span>
          </button>

          <button
            type="button"
            onClick={() => setSection('backend')}
            className={`flex items-center gap-2 rounded-[5px] px-2 py-1.5 text-left font-sans text-xs font-semibold transition-colors ${
              section === 'backend'
                ? 'bg-[var(--color-surface-paper)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                : 'text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)]/70'
            }`}
          >
            <AppGlyphIcon appId="backend-studio" className="h-4 w-4 shrink-0" />
            <span>Backend</span>
          </button>

          <button
            type="button"
            onClick={() => setSection('ai-stack')}
            className={`flex items-center gap-2 rounded-[5px] px-2 py-1.5 text-left font-sans text-xs font-semibold transition-colors ${
              section === 'ai-stack'
                ? 'bg-[var(--color-surface-paper)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                : 'text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)]/70'
            }`}
          >
            <AppGlyphIcon appId="rag-lab" className="h-4 w-4 shrink-0" />
            <span>AI & MCP</span>
          </button>

          <div className="my-1 border-t border-[var(--color-border-subtle)]" />

          <button
            type="button"
            onClick={() => onOpenApp?.('projects')}
            className="flex items-center gap-2 rounded-[5px] px-2 py-1.5 text-left font-sans text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)]/70"
          >
            <AppGlyphIcon appId="projects" className="h-4 w-4 shrink-0" />
            <span>Projects</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenApp?.('terminal')}
            className="flex items-center gap-2 rounded-[5px] px-2 py-1.5 text-left font-sans text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)]/70"
          >
            <AppGlyphIcon appId="terminal" className="h-4 w-4 shrink-0" />
            <span>Terminal</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenContact?.()}
            className="flex items-center gap-2 rounded-[5px] px-2 py-1.5 text-left font-sans text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)]/70"
          >
            <ContactMailIcon className="h-4 w-4 shrink-0" />
            <span>Contact</span>
          </button>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 bg-[var(--color-surface-paper)] p-3.5">
        <div className="space-y-3">
          <div className="flex items-baseline justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-2">
            <h2 className="text-lg font-bold tracking-tight text-[var(--color-ink-primary)]">{active.title}</h2>
            <span className="font-mono text-[11px] font-semibold text-[var(--color-terracotta-text)]">
              Bio Pending
            </span>
          </div>

          <div className="space-y-1">
            {(
              [
                { id: 'overview', label: 'Portfolio Overview', icon: 'about' as const },
                { id: 'backend', label: 'Backend Engineering', icon: 'backend-studio' as const },
                { id: 'ai-stack', label: 'AI & Agent Tooling', icon: 'rag-lab' as const }
              ] as const
            ).map((row) => {
              const isSelected = section === row.id;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => setSection(row.id)}
                  className={`flex w-full items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 text-left text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-[#E2DFD6] text-[var(--color-ink-primary)]'
                      : 'text-[var(--color-ink-primary)] hover:bg-[#EFE8D8]/60'
                  }`}
                >
                  <DesktopFolderIcon className="h-4 w-5 shrink-0" />
                  <span>{row.label}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-[var(--radius-control)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/65 p-3">
            <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">{active.subtitle}</p>
            <ul className="mt-2 space-y-1 text-xs leading-snug text-[var(--color-ink-primary)]">
              {active.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-1.5">
                  <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--color-border-strong)]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-2">
          <span className="font-mono text-[11px] font-semibold text-[var(--color-ink-secondary)]">
            {PORTFOLIO_FOUNDATION.tagline}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOpenApp?.('projects')}
              className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]"
            >
              Open Projects
            </button>
            <button
              type="button"
              onClick={() => onOpenApp?.('resume')}
              className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)]"
            >
              Resume
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
