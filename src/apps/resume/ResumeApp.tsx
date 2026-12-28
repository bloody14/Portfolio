import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';

export function ResumeApp() {
  return (
    <div className="space-y-4 p-4 sm:p-5">
      <section className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[var(--color-ink-primary)]">Resume & Achievements</h2>
          <span className="rounded-full border border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
            Awaiting Verified PDF
          </span>
        </div>
        <p className="mt-1.5 text-sm text-[var(--color-ink-primary)]">
          Target Focus: <strong>{PORTFOLIO_FOUNDATION.roleFocus}</strong>
        </p>
      </section>

      <section className="space-y-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-4">
        <h3 className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--color-teal-primary)]">
          Verification Status Notice
        </h3>
        <p className="text-sm text-[var(--color-ink-primary)]">
          Semantic HTML resume sections, metadata-scrubbed PDF download, Education credentials, and exact Smart India
          Hackathon (SIH) recognition wording remain withheld until verified owner records are supplied.
        </p>
      </section>
    </div>
  );
}
