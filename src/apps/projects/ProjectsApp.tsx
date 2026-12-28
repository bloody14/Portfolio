import { useState } from 'react';
import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';
import type { AppId, VerifiedProjectRecord } from '../../data/verified/types.ts';
import { ExternalLink } from '../../components/ui/ExternalLink.tsx';
import { DesktopFolderIcon } from '../../components/icons/OsIcons.tsx';

export interface ProjectsAppProps {
  readonly projects?: readonly VerifiedProjectRecord[];
  readonly onOpenApp?: (id: AppId) => void;
}

type StageFilter = 'all' | 'deployed' | 'tested' | 'verified';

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
    <div className="grid h-full min-h-[260px] gap-3 p-3.5 md:grid-cols-[170px_1fr]">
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
              { id: 'deployed', label: 'Deployed' },
              { id: 'tested', label: 'Research / Colab' },
              { id: 'verified', label: 'Verified' }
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
          Showing owner-verified case studies only. Missing URLs remain hidden.
        </p>
      </aside>

      <section aria-label="Case Studies Pane" className="os-scrollbar min-w-0 space-y-3 overflow-y-auto pr-0.5">
        {visibleProjects.length === 0 ? (
          <div className="rounded-[var(--radius-control)] border-[1.5px] border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/70 p-3.5">
            <div className="flex items-start gap-2.5">
              <DesktopFolderIcon className="h-8 w-9 shrink-0" />
              <div className="space-y-1.5">
                <h2 className="text-sm font-bold text-[var(--color-ink-primary)]">
                  No Projects Match Selected Filter
                </h2>
                <p className="text-xs leading-relaxed text-[var(--color-ink-primary)]">
                  Switch back to &ldquo;All ({projects.length})&rdquo; to inspect available verified engineering work.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]"
                  >
                    Show All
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
              <article className="space-y-3 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-2.5">
                  <div>
                    <h2 className="text-lg font-bold text-[var(--color-ink-primary)] sm:text-xl">{activeProject.title}</h2>
                    {activeProject.subtitle ? (
                      <p className="font-mono text-xs font-semibold text-[var(--color-teal-primary)]">
                        {activeProject.subtitle}
                      </p>
                    ) : null}
                  </div>
                  <span className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-sage-tint)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                    Verified {activeProject.evidence.lastVerifiedDate}
                  </span>
                </div>

                {activeProject.implementationStatusLabel ? (
                  <p className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-ochre-tint)]/75 px-3 py-2 font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
                    Status: {activeProject.implementationStatusLabel}
                  </p>
                ) : null}

                <p className="text-sm leading-relaxed text-[var(--color-ink-primary)]">{activeProject.summary}</p>

                {activeProject.problemStatement || activeProject.engineeringObjective ? (
                  <div className="grid gap-2.5 text-sm sm:grid-cols-2">
                    {activeProject.problemStatement ? (
                      <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/75 p-3">
                        <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">Problem Statement</p>
                        <p className="mt-1 leading-relaxed text-[var(--color-ink-primary)]">
                          {activeProject.problemStatement}
                        </p>
                      </div>
                    ) : null}
                    {activeProject.engineeringObjective ? (
                      <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/75 p-3">
                        <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">Engineering Objectives</p>
                        <p className="mt-1 leading-relaxed text-[var(--color-ink-primary)]">
                          {activeProject.engineeringObjective}
                        </p>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {activeProject.technicalApproach ? (
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] p-3 text-sm">
                    <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">Technical Approach &amp; Execution</p>
                    <p className="mt-1 leading-relaxed text-[var(--color-ink-primary)]">
                      {activeProject.technicalApproach}
                    </p>
                  </div>
                ) : null}

                {activeProject.backendArchitecture || activeProject.aiMlArchitecture ? (
                  <div className="grid gap-2.5 text-sm sm:grid-cols-2">
                    {activeProject.backendArchitecture ? (
                      <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-3">
                        <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">Backend &amp; Execution Architecture</p>
                        <p className="mt-1 leading-relaxed text-[var(--color-ink-primary)]">
                          {activeProject.backendArchitecture}
                        </p>
                      </div>
                    ) : null}
                    {activeProject.aiMlArchitecture ? (
                      <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-3">
                        <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">AI / Optimization Architecture</p>
                        <p className="mt-1 leading-relaxed text-[var(--color-ink-primary)]">
                          {activeProject.aiMlArchitecture}
                        </p>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="grid gap-2.5 text-sm sm:grid-cols-2">
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-3">
                    <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">Personal Contribution</p>
                    <p className="mt-1 leading-relaxed text-[var(--color-ink-primary)]">
                      {activeProject.evidence.personalContribution}
                    </p>
                  </div>
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-3">
                    <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">Implementation Evidence</p>
                    <p className="mt-1 leading-relaxed text-[var(--color-ink-primary)]">
                      {activeProject.evidence.implementationEvidence}
                    </p>
                  </div>
                </div>

                {activeProject.completedScope || activeProject.plannedScope ? (
                  <div className="grid gap-2 text-xs sm:grid-cols-2">
                    {activeProject.completedScope ? (
                      <div className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-sage-tint)]/45 p-2.5">
                        <p className="font-mono font-bold text-[var(--color-ink-primary)]">Completed Scope</p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[var(--color-ink-primary)]">
                          {activeProject.completedScope.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {activeProject.plannedScope ? (
                      <div className="rounded-[4px] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)]/40 p-2.5">
                        <p className="font-mono font-bold text-[var(--color-ink-primary)]">Planned / In Development</p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[var(--color-ink-secondary)]">
                          {activeProject.plannedScope.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {activeProject.deliverablesTable && activeProject.deliverablesTable.length > 0 ? (
                  <div className="space-y-1.5">
                    <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                      Delivery Table (Expected Deliverables)
                    </p>
                    <div className="overflow-x-auto rounded-[4px] border border-[var(--color-border-strong)]">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead className="border-b border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-[11px] font-bold">
                          <tr>
                            <th className="px-2.5 py-1.5">Deliverable</th>
                            <th className="px-2.5 py-1.5">Engineering Scope</th>
                            <th className="px-2.5 py-1.5">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activeProject.deliverablesTable.map((row) => (
                            <tr
                              key={row.deliverable}
                              className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)]"
                            >
                              <td className="px-2.5 py-1.5 font-semibold text-[var(--color-ink-primary)]">
                                {row.deliverable}
                              </td>
                              <td className="px-2.5 py-1.5 text-[var(--color-ink-secondary)]">{row.scope}</td>
                              <td className="px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[var(--color-teal-primary)]">
                                {row.status}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : null}

                {activeProject.technologies && activeProject.technologies.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {activeProject.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-ink-primary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                ) : null}

                {activeProject.evidence.screenshotAssets.length > 0 ? (
                  <div className="space-y-1.5">
                    <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                      Verified Interface Preview
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {activeProject.evidence.screenshotAssets.map((imgSrc) => (
                        <figure
                          key={imgSrc}
                          className="overflow-hidden rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]"
                        >
                          <img
                            src={imgSrc}
                            alt={`${activeProject.title} interface screenshot`}
                            loading="lazy"
                            className="h-auto w-full object-cover"
                          />
                          <figcaption className="px-2.5 py-1.5 font-mono text-[10px] text-[var(--color-ink-secondary)]">
                            Owner-supplied preview ({activeProject.title}). Additional screens pending upload.
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-2 pt-1 font-mono text-xs font-semibold">
                  {activeProject.evidence.repositoryUrl ? (
                    <ExternalLink
                      href={activeProject.evidence.repositoryUrl}
                      className="inline-flex items-center rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] px-2.5 py-1 text-[var(--color-ink-primary)] hover:bg-[var(--color-ochre-folder)]"
                    >
                      Source Repository ↗
                    </ExternalLink>
                  ) : null}
                  {activeProject.evidence.workingDemoUrl ? (
                    <ExternalLink
                      href={activeProject.evidence.workingDemoUrl}
                      className="inline-flex items-center rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-2.5 py-1 text-[var(--color-ink-primary)]"
                    >
                      Live Deployment ↗
                    </ExternalLink>
                  ) : null}
                  {activeProject.evidence.externalLinks?.map((item) => (
                    <ExternalLink
                      key={item.url}
                      href={item.url}
                      className="inline-flex items-center rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-2.5 py-1 text-[var(--color-ink-primary)]"
                    >
                      {item.label} ↗
                    </ExternalLink>
                  ))}
                </div>
              </article>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
