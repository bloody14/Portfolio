import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';

export function AboutApp() {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="font-mono text-xs font-semibold uppercase tracking-wide text-[var(--color-teal-primary)]">
          {PORTFOLIO_FOUNDATION.roleFocus}
        </p>
        <h2 className="text-2xl font-bold text-[var(--color-ink-primary)]">{PORTFOLIO_FOUNDATION.productName}</h2>
        <p className="text-base text-[var(--color-ink-secondary)]">{PORTFOLIO_FOUNDATION.canonicalOriginNotice}</p>
      </div>
      <div className="rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-4">
        <p className="font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
          Foundation Verification Active: Release 1 content modules await verified developer bio, flagship project evidence, and metadata-scrubbed resume PDF.
        </p>
      </div>
    </div>
  );
}
