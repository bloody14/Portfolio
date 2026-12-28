import type { ReactNode } from 'react';
import type { AppId } from '../../data/verified/types.ts';

export type StudioMode = 'explore' | 'technical';

export interface StudioChromeProps {
  readonly title: string;
  readonly integrityNote: string;
  readonly mode: StudioMode;
  readonly onChangeMode: (mode: StudioMode) => void;
  readonly onOpenApp?: ((id: AppId) => void) | undefined;
  readonly children: ReactNode;
}

export function StudioChrome({
  title,
  integrityNote,
  mode,
  onChangeMode,
  onOpenApp,
  children
}: StudioChromeProps) {
  return (
    <div className="space-y-4 p-3.5 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--color-border-subtle)] pb-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-[var(--color-ink-primary)] sm:text-lg">{title}</h2>
          <p className="font-mono text-[11px] font-semibold text-[var(--color-ink-secondary)]">{integrityNote}</p>
        </div>

        <div role="tablist" aria-label="Explanation Level" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'explore'}
            onClick={() => onChangeMode('explore')}
            className={`min-h-[36px] rounded-[var(--radius-control)] border px-3 py-1 font-mono text-xs font-bold transition-colors ${
              mode === 'explore'
                ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] text-[var(--color-ink-primary)] hover:border-[var(--color-border-strong)]'
            }`}
          >
            Explore Mode (Plain Guide)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'technical'}
            onClick={() => onChangeMode('technical')}
            className={`min-h-[36px] rounded-[var(--radius-control)] border px-3 py-1 font-mono text-xs font-bold transition-colors ${
              mode === 'technical'
                ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] text-[var(--color-ink-primary)] hover:border-[var(--color-border-strong)]'
            }`}
          >
            Technical Mode
          </button>
        </div>
      </div>

      {children}

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-3">
        <span className="font-mono text-[11px] text-[var(--color-ink-secondary)]">
          Local deterministic UI — no remote model execution.
        </span>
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
            Finder
          </button>
        </div>
      </footer>
    </div>
  );
}
