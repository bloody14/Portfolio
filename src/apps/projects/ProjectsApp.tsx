import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';

export function ProjectsApp() {
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold text-[var(--color-ink-primary)]">Project Studio</h2>
      <p className="text-base text-[var(--color-ink-secondary)]">
        Verified projects loaded: {PORTFOLIO_FOUNDATION.verifiedProjects.length}. Candidate projects await ClaimEvidence verification before publication.
      </p>
    </div>
  );
}
