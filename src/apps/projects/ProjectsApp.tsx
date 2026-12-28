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
    <div className="grid gap-4 md:grid-cols-[200px_1fr]">
      <aside
        aria-label="Project Filters"
        className="rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-3"
      >
        <p className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--color-ink-primary)]">
          Explorer
        </p>
        <div className="mt-2 flex flex-col gap-1.5">
          {(
            [
              { id: 'all', label: `All Verified (${projects.length})` },
              { id: 'verified', label: 'Verified Stage' },
              { id: 'deployed', label: 'Deployed Stage' }
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-[4px] border px-2.5 py-1.5 text-left font-mono text-xs font-semibold transition-colors ${
                filter === item.id
                  ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)]'
                  : 'border-transparent text-[var(--color-ink-primary)] hover:border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-paper)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-4 border-t border-[var(--color-border-subtle)] pt-3">
          <p className="font-mono text-[11px] font-semibold uppercase text-[var(--color-ink-secondary)]">
            Integrity Policy
          </p>
          <p className="mt-1 text-xs leading-snug text-[var(--color-ink-primary)]">
            Only projects with verified ClaimEvidence artifacts publish to production.
          </p>
        </div>
      </aside>

      <section aria-label="Case Studies Pane" className="min-w-0 space-y-4">
        {visibleProjects.length === 0 ? (
          <div className="rounded-[var(--radius-control)] border-2 border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-5">
            <div className="flex items-start gap-3">
              <DesktopFolderIcon className="h-10 w-12 shrink-0" />
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-[var(--color-ink-primary)]">
                  Verified Case Studies Awaiting Evidence ({projects.length} loaded)
                </h2>
                <p className="text-sm text-[var(--color-ink-primary)]">
                  Candidate projects require verified repository links, commit/release references, and personal
                  contribution records before publication in Release 1.
                </p>
                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenApp?.('terminal')}
                    className="rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)]"
                  >
                    Inspect via Terminal
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenApp?.('about')}
                    className="rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)]"
                  >
                    Back to Overview
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-2.5 sm:grid-cols-2">
              {visibleProjects.map((proj) => {
                const isSelected = activeProject?.slug === proj.slug;
                return (
                  <button
                    key={proj.slug}
                    type="button"
                    onClick={() => setSelectedSlug(proj.slug)}
                    className={`flex items-start gap-2.5 rounded-[var(--radius-control)] border-[1.5px] p-3 text-left transition-colors ${
                      isSelected
                        ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] shadow-[var(--shadow-hard-sm)]'
                        : 'border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] hover:bg-[var(--color-surface-beige)]'
                    }`}
                  >
                    <DesktopFolderIcon className="h-8 w-9 shrink-0" />
                    <span className="min-w-0">
                      <span className="block truncate font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                        {proj.title}
                      </span>
                      <span className="mt-0.5 inline-block rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-1.5 py-0.5 font-mono text-[11px] font-semibold uppercase text-[var(--color-ink-primary)]">
                        {proj.maturityStage}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {activeProject !== null ? (
              <article className="space-y-3 rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-2">
                  <h2 className="text-lg font-bold text-[var(--color-ink-primary)]">{activeProject.title}</h2>
                  <span className="font-mono text-xs font-semibold text-[var(--color-teal-primary)]">
                    Verified {activeProject.evidence.lastVerifiedDate}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--color-ink-primary)]">{activeProject.summary}</p>
                <div className="grid gap-2 text-xs sm:grid-cols-2">
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-2.5">
                    <p className="font-mono font-bold text-[var(--color-ink-primary)]">Personal Contribution</p>
                    <p className="mt-1 text-[var(--color-ink-primary)]">
                      {activeProject.evidence.personalContribution}
                    </p>
                  </div>
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-2.5">
                    <p className="font-mono font-bold text-[var(--color-ink-primary)]">Implementation Evidence</p>
                    <p className="mt-1 text-[var(--color-ink-primary)]">
                      {activeProject.evidence.implementationEvidence}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-1 font-mono text-xs font-semibold">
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
