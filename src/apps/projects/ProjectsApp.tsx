import { useState } from 'react';
import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';
import type { AppId, VerifiedProjectRecord } from '../../data/verified/types.ts';
import { ExternalLink } from '../../components/ui/ExternalLink.tsx';
import { DesktopFolderIcon } from '../../components/icons/OsIcons.tsx';

export interface ProjectsAppProps {
  readonly projects?: readonly VerifiedProjectRecord[];
  readonly onOpenApp?: (id: AppId) => void;
}

type StageFilter = 'all' | 'verified' | 'deployed';

export function ProjectsApp({
  projects = PORTFOLIO_FOUNDATION.verifiedProjects,
  onOpenApp
}: ProjectsAppProps) {
  const [filter, setFilter] = useState<StageFilter>('all');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(() => projects[0]?.slug ?? null);

  const visibleProjects = projects.filter((proj) => {
    if (filter === 'all') {
      return true;
    }
    return proj.maturityStage === filter;
  });

  const activeProject =
    visibleProjects.find((item) => item.slug === selectedSlug) ?? visibleProjects[0] ?? null;

  return (
    <div className="grid h-full min-h-[220px] gap-3 p-3.5 md:grid-cols-[155px_1fr]">
      <aside
        aria-label="Project Filters"
        className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-2.5"
      >
        <p className="font-mono text-[11px] font-bold uppercase tracking-wide text-[var(--color-ink-primary)]">
          Explorer
        </p>
        <div className="mt-2 flex flex-col gap-1">
          {(
            [
              { id: 'all', label: `All (${projects.length})` },
              { id: 'verified', label: 'Verified' },
              { id: 'deployed', label: 'Deployed' }
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-[4px] border px-2 py-1 text-left font-mono text-xs font-semibold transition-colors ${
                filter === item.id
                  ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                  : 'border-transparent text-[var(--color-ink-primary)] hover:border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-paper)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="mt-3 border-t border-[var(--color-border-subtle)] pt-2 text-[11px] leading-snug text-[var(--color-ink-secondary)]">
          Strict ClaimEvidence filter enabled.
        </p>
      </aside>

      <section aria-label="Case Studies Pane" className="min-w-0 space-y-3">
        {visibleProjects.length === 0 ? (
          <div className="rounded-[var(--radius-control)] border-[1.5px] border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/70 p-3.5">
            <div className="flex items-start gap-2.5">
              <DesktopFolderIcon className="h-8 w-9 shrink-0" />
              <div className="space-y-1.5">
                <h2 className="text-sm font-bold text-[var(--color-ink-primary)]">
                  Verified Case Studies Awaiting Evidence ({projects.length} loaded)
                </h2>
                <p className="text-xs leading-relaxed text-[var(--color-ink-primary)]">
                  Candidate repositories publish here only after verified links, commits, and personal contributions are
                  submitted.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenApp?.('terminal')}
                    className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]"
                  >
                    Terminal: projects
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenApp?.('about')}
                    className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]"
                  >
                    Finder
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-2">
              {visibleProjects.map((proj) => {
                const isSelected = activeProject?.slug === proj.slug;
                return (
                  <button
                    key={proj.slug}
                    type="button"
                    onClick={() => setSelectedSlug(proj.slug)}
                    className={`flex items-start gap-2 rounded-[var(--radius-control)] border p-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] shadow-[1px_1px_0px_#2B2723]'
                        : 'border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] hover:bg-[var(--color-surface-beige)]'
                    }`}
                  >
                    <DesktopFolderIcon className="h-7 w-8 shrink-0" />
                    <span className="min-w-0">
                      <span className="block truncate font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                        {proj.title}
                      </span>
                      <span className="mt-0.5 inline-block rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-ink-primary)]">
                        {proj.maturityStage}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {activeProject !== null ? (
              <article className="space-y-2.5 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-1.5">
                  <h2 className="text-base font-bold text-[var(--color-ink-primary)]">{activeProject.title}</h2>
                  <span className="font-mono text-xs font-semibold text-[var(--color-teal-primary)]">
                    Verified {activeProject.evidence.lastVerifiedDate}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--color-ink-primary)]">{activeProject.summary}</p>
                <div className="grid gap-2 text-xs sm:grid-cols-2">
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-2">
                    <p className="font-mono font-bold text-[var(--color-ink-primary)]">Personal Contribution</p>
                    <p className="mt-0.5 text-[var(--color-ink-primary)]">
                      {activeProject.evidence.personalContribution}
                    </p>
                  </div>
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-2">
                    <p className="font-mono font-bold text-[var(--color-ink-primary)]">Implementation Evidence</p>
                    <p className="mt-0.5 text-[var(--color-ink-primary)]">
                      {activeProject.evidence.implementationEvidence}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 font-mono text-xs font-semibold">
                  {activeProject.evidence.repositoryUrl ? (
                    <ExternalLink
                      href={activeProject.evidence.repositoryUrl}
                      className="text-[var(--color-teal-primary)] underline"
                    >
                      Source Repository
                    </ExternalLink>
                  ) : null}
                  {activeProject.evidence.workingDemoUrl ? (
                    <ExternalLink
                      href={activeProject.evidence.workingDemoUrl}
                      className="text-[var(--color-teal-primary)] underline"
                    >
                      Verified Demo
                    </ExternalLink>
                  ) : null}
                </div>
              </article>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
