import { useState } from 'react';
import {
  DRAFT_PROJECT_CASE_STUDIES,
  type CaseStudyLifecycleStatus,
  type StructuredProjectCaseStudy
} from '../../data/verified/candidateCaseStudies.ts';
import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';
import type { AppId, VerifiedProjectRecord } from '../../data/verified/types.ts';
import { ExternalLink } from '../../components/ui/ExternalLink.tsx';
import { DesktopFolderIcon } from '../../components/icons/OsIcons.tsx';
import { resolveAppAssetUrl } from '../../lib/urlSafety.ts';

export interface ProjectsAppProps {
  readonly projects?: readonly VerifiedProjectRecord[];
  readonly draftStudies?: readonly StructuredProjectCaseStudy[];
  readonly onOpenApp?: (id: AppId) => void;
}

type StatusFilter = 'all' | CaseStudyLifecycleStatus;

const SCREENSHOT_CAPTIONS: Readonly<Record<string, string>> = {
  'assetflow-overview.jpg': 'Organization Sign-In & Hardware Lifecycle Overview',
  'assetflow-dashboard.jpg': 'Executive Overview — Active Fleet & Status Mix Dashboard',
  'assetflow-3d-inspector.jpg': '3D Hardware & Motherboard Lab — PCB Component Inspector',
  'assetflow-requests-copilot.jpg': 'Asset Requests & Fulfilment + Floating AI Copilot',
  'assetflow-ai-assistant.jpg': 'AI & Predictive Intelligence (Local DB/RAG Fallback View)'
};

function formatScreenshotCaption(imgSrc: string, idx: number, projectName: string): string {
  const filename = imgSrc.split('/').pop() ?? '';
  return SCREENSHOT_CAPTIONS[filename] ?? `${projectName} Interface Screen ${idx + 1}`;
}

const STATUS_STYLE: Readonly<
  Record<CaseStudyLifecycleStatus, { readonly label: string; readonly cls: string }>
> = {
  verified: {
    label: 'Verified',
    cls: 'border-[var(--color-border-strong)] bg-[var(--color-sage-tint)] text-[var(--color-ink-primary)]'
  },
  prototype: {
    label: 'Prototype',
    cls: 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] text-[var(--color-ink-primary)]'
  },
  in_progress: {
    label: 'In Progress',
    cls: 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] text-[var(--color-ink-primary)]'
  },
  planned: {
    label: 'Planned',
    cls: 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] text-[var(--color-ink-secondary)]'
  }
};

function adaptVerifiedRecordToCaseStudy(proj: VerifiedProjectRecord): StructuredProjectCaseStudy {
  return {
    slug: proj.slug,
    projectName: proj.title,
    subtitle: proj.subtitle ?? 'Verified Portfolio Case Study',
    currentDevelopmentStatus: proj.maturityStage === 'verified' || proj.maturityStage === 'deployed' ? 'verified' : 'in_progress',
    statusSummaryBadge: proj.implementationStatusLabel ?? proj.maturityStage,
    problemStatement: proj.problemStatement ?? proj.summary,
    objective: proj.engineeringObjective ?? proj.summary,
    actualRoleAndContribution: proj.evidence.personalContribution,
    architecture: {
      summary: proj.technicalApproach ?? proj.summary,
      backend: proj.backendArchitecture ?? 'Verified implementation details attached in evidence record.',
      frontendOrClient: 'Static-safe client presentation.'
    },
    technologyStack: {
      confirmedOrStated: proj.technologies ?? [],
      pendingVerificationNote: 'Verified project record.'
    },
    implementedFeatures: {
      verifiedNow: proj.completedScope ?? [proj.evidence.implementationEvidence],
      unverifiedOrPlanned: proj.plannedScope ?? []
    },
    aiMlMethodology: proj.aiMlArchitecture ?? 'Not applicable / verified in record.',
    evaluationAndMeasurableResults: {
      status: 'verified',
      summary: proj.evidence.testReportRef ?? proj.evidence.implementationEvidence
    },
    repositoryUrl: proj.evidence.repositoryUrl ?? null,
    demoUrl: proj.evidence.workingDemoUrl ?? null,
    evidenceAndScreenshots: proj.evidence,
    ...(proj.deliverablesTable !== undefined ? { deliverablesTable: proj.deliverablesTable } : {}),
    pendingVerificationItems: []
  };
}

export function ProjectsApp({
  projects = PORTFOLIO_FOUNDATION.verifiedProjects,
  draftStudies,
  onOpenApp
}: ProjectsAppProps) {
  const effectiveDrafts =
    draftStudies !== undefined ? draftStudies : projects === PORTFOLIO_FOUNDATION.verifiedProjects ? DRAFT_PROJECT_CASE_STUDIES : [];

  const allCaseStudies: readonly StructuredProjectCaseStudy[] = [
    ...projects.map(adaptVerifiedRecordToCaseStudy),
    ...effectiveDrafts
  ];

  const [filter, setFilter] = useState<StatusFilter>('all');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(() => allCaseStudies[0]?.slug ?? null);

  const visibleStudies = allCaseStudies.filter((item) => {
    if (filter === 'all') {
      return true;
    }
    return item.currentDevelopmentStatus === filter;
  });

  const activeStudy =
    visibleStudies.find((item) => item.slug === selectedSlug) ?? visibleStudies[0] ?? null;

  const counts = {
    verified: allCaseStudies.filter((s) => s.currentDevelopmentStatus === 'verified').length,
    prototype: allCaseStudies.filter((s) => s.currentDevelopmentStatus === 'prototype').length,
    in_progress: allCaseStudies.filter((s) => s.currentDevelopmentStatus === 'in_progress').length,
    planned: allCaseStudies.filter((s) => s.currentDevelopmentStatus === 'planned').length
  };

  return (
    <div className="grid h-full min-h-[280px] gap-3 p-3.5 md:grid-cols-[190px_1fr]">
      <aside
        aria-label="Project Filters"
        className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-3"
      >
        <p className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--color-ink-primary)]">
          Status Filter
        </p>
        <div className="mt-2 flex flex-col gap-1">
          {(
            [
              { id: 'all', label: `All (${allCaseStudies.length})` },
              { id: 'verified', label: `Verified (${counts.verified})` },
              { id: 'in_progress', label: `In Progress (${counts.in_progress})` },
              { id: 'prototype', label: `Prototype (${counts.prototype})` },
              { id: 'planned', label: `Planned (${counts.planned})` }
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-[4px] border px-2.5 py-1.5 text-left font-mono text-xs font-semibold transition-colors ${
                filter === item.id
                  ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                  : 'border-transparent text-[var(--color-ink-primary)] hover:border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-paper)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-1.5 border-t border-[var(--color-border-subtle)] pt-2.5 text-xs leading-snug text-[var(--color-ink-secondary)]">
          <p className="font-mono font-bold text-[var(--color-ink-primary)]">
            Verified Gate: {projects.length}
          </p>
          <p>
            <code>verifiedProjects</code> stays <code>[]</code> until source code, benchmarks &amp; owner approval are
            confirmed.
          </p>
        </div>
      </aside>

      <section aria-label="Case Studies Pane" className="os-scrollbar min-w-0 space-y-3 overflow-y-auto pr-0.5">
        {visibleStudies.length === 0 ? (
          <div className="rounded-[var(--radius-control)] border-[1.5px] border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/75 p-4">
            <div className="flex items-start gap-3">
              <DesktopFolderIcon className="h-8 w-9 shrink-0" />
              <div className="space-y-2">
                <h2 className="text-base font-bold text-[var(--color-ink-primary)]">
                  {filter === 'verified'
                    ? `Verified Case Studies Awaiting Owner Sign-Off (${projects.length} promoted)`
                    : 'No Case Studies in This Lifecycle Stage Yet'}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--color-ink-primary)]">
                  {filter === 'verified'
                    ? 'Candidate projects (AssetFlow AI & SIH Next Route) are currently tracked honestly under In Progress and Prototype until repository audits and quantitative benchmarks are completed.'
                    : 'Switch back to All to inspect prepared case studies and their explicit verification status.'}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-3 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]"
                  >
                    Show All ({allCaseStudies.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenApp?.('about')}
                    className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]"
                  >
                    Finder
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {visibleStudies.map((study) => {
                const isSelected = activeStudy?.slug === study.slug;
                const badge = STATUS_STYLE[study.currentDevelopmentStatus];
                return (
                  <button
                    key={study.slug}
                    type="button"
                    onClick={() => setSelectedSlug(study.slug)}
                    className={`flex min-w-[200px] flex-1 items-start gap-2.5 rounded-[var(--radius-control)] border p-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] shadow-[1px_1px_0px_#2B2723]'
                        : 'border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] hover:bg-[var(--color-surface-beige)]'
                    }`}
                  >
                    <DesktopFolderIcon className="h-7 w-8 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-sm font-bold text-[var(--color-ink-primary)]">
                        {study.projectName}
                      </span>
                      <span
                        className={`mt-1 inline-block whitespace-nowrap rounded-[4px] border px-2 py-0.5 font-mono text-xs font-bold uppercase ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {activeStudy !== null ? (
              <article className="space-y-3.5 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-2.5">
                  <div>
                    <h2 className="text-lg font-bold text-[var(--color-ink-primary)] sm:text-xl">
                      {activeStudy.projectName}
                    </h2>
                    <p className="font-mono text-xs font-semibold text-[var(--color-teal-primary)]">
                      {activeStudy.subtitle}
                    </p>
                  </div>
                  <span
                    className={`rounded-[4px] border px-2.5 py-0.5 font-mono text-xs font-bold ${STATUS_STYLE[activeStudy.currentDevelopmentStatus].cls}`}
                  >
                    {activeStudy.statusSummaryBadge}
                  </span>
                </div>

                <div className="grid gap-2.5 text-sm sm:grid-cols-2">
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/75 p-3">
                    <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">Problem Statement</p>
                    <p className="mt-1 leading-relaxed text-[var(--color-ink-primary)]">{activeStudy.problemStatement}</p>
                  </div>
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/75 p-3">
                    <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">Objective</p>
                    <p className="mt-1 leading-relaxed text-[var(--color-ink-primary)]">{activeStudy.objective}</p>
                  </div>
                </div>

                <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-3 text-sm">
                  <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                    My Actual Role &amp; Contribution
                  </p>
                  <p className="mt-1 leading-relaxed text-[var(--color-ink-primary)]">
                    {activeStudy.actualRoleAndContribution}
                  </p>
                </div>

                <div className="grid gap-2.5 text-sm sm:grid-cols-3">
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] p-3">
                    <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">Architecture Overview</p>
                    <p className="mt-1 leading-relaxed text-[var(--color-ink-secondary)]">
                      {activeStudy.architecture.summary}
                    </p>
                  </div>
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] p-3">
                    <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">Backend &amp; Execution</p>
                    <p className="mt-1 leading-relaxed text-[var(--color-ink-secondary)]">
                      {activeStudy.architecture.backend}
                    </p>
                  </div>
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] p-3">
                    <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">Client / Interface</p>
                    <p className="mt-1 leading-relaxed text-[var(--color-ink-secondary)]">
                      {activeStudy.architecture.frontendOrClient}
                    </p>
                  </div>
                </div>

                <div className="grid gap-2.5 text-sm sm:grid-cols-2">
                  <div className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-sage-tint)]/40 p-3">
                    <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                      Observed / Confirmed Evidence
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[var(--color-ink-primary)]">
                      {activeStudy.implementedFeatures.verifiedNow.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-[4px] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)]/45 p-3">
                    <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                      Pending Audit / Further Development
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[var(--color-ink-secondary)]">
                      {activeStudy.implementedFeatures.unverifiedOrPlanned.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="grid gap-2.5 text-sm sm:grid-cols-2">
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/70 p-3">
                    <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">AI / ML Methodology</p>
                    <p className="mt-1 leading-relaxed text-[var(--color-ink-primary)]">{activeStudy.aiMlMethodology}</p>
                  </div>
                  <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/70 p-3">
                    <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">
                      Evaluation &amp; Measurable Results ({activeStudy.evaluationAndMeasurableResults.status})
                    </p>
                    <p className="mt-1 leading-relaxed text-[var(--color-ink-primary)]">
                      {activeStudy.evaluationAndMeasurableResults.summary}
                    </p>
                  </div>
                </div>

                {activeStudy.deliverablesTable && activeStudy.deliverablesTable.length > 0 ? (
                  <div className="space-y-1.5">
                    <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                      Delivery Table (Expected Deliverables)
                    </p>
                    <div className="overflow-x-auto rounded-[4px] border border-[var(--color-border-strong)]">
                      <table className="w-full border-collapse text-left text-xs sm:text-sm">
                        <thead className="border-b border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-xs font-bold">
                          <tr>
                            <th className="px-2.5 py-1.5">Deliverable</th>
                            <th className="px-2.5 py-1.5">Engineering Scope</th>
                            <th className="px-2.5 py-1.5">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activeStudy.deliverablesTable.map((row) => (
                            <tr
                              key={row.deliverable}
                              className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)]"
                            >
                              <td className="px-2.5 py-1.5 font-semibold text-[var(--color-ink-primary)]">
                                {row.deliverable}
                              </td>
                              <td className="px-2.5 py-1.5 text-[var(--color-ink-secondary)]">{row.scope}</td>
                              <td className="px-2.5 py-1.5 font-mono text-xs font-semibold text-[var(--color-teal-primary)]">
                                {row.status}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : null}

                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    {activeStudy.technologyStack.confirmedOrStated.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-ink-primary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <p className="font-mono text-xs text-[var(--color-ink-secondary)]">
                    Note: {activeStudy.technologyStack.pendingVerificationNote}
                  </p>
                </div>

                {activeStudy.evidenceAndScreenshots.screenshotAssets.length > 0 ? (
                  <div className="space-y-2">
                    <div className="space-y-0.5">
                      <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                        Evidence &amp; Screenshots ({activeStudy.evidenceAndScreenshots.screenshotAssets.length})
                      </p>
                      <p className="font-mono text-xs text-[var(--color-ink-secondary)]">
                        {activeStudy.evidenceAndScreenshots.implementationEvidence}
                      </p>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {activeStudy.evidenceAndScreenshots.screenshotAssets.map((imgSrc, idx) => {
                        const caption = formatScreenshotCaption(imgSrc, idx, activeStudy.projectName);
                        return (
                          <figure
                            key={imgSrc}
                            className="overflow-hidden rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]"
                          >
                            <img
                              src={resolveAppAssetUrl(imgSrc)}
                              alt={`${activeStudy.projectName} interface screenshot ${idx + 1} — ${caption}`}
                              width={1200}
                              height={630}
                              loading="lazy"
                              className="h-auto w-full object-cover"
                            />
                            <figcaption className="px-2.5 py-1.5 font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
                              {idx + 1}. {caption}
                            </figcaption>
                          </figure>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="rounded-[4px] border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/60 px-3 py-2 font-mono text-xs text-[var(--color-ink-secondary)]">
                    Screenshots Pending Verification — {activeStudy.evidenceAndScreenshots.implementationEvidence}
                  </p>
                )}

                {activeStudy.pendingVerificationItems.length > 0 ? (
                  <div className="rounded-[4px] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/60 p-3 text-xs">
                    <p className="font-mono font-bold text-[var(--color-terracotta-text)]">
                      Still Required to Promote to Verified Status
                    </p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[var(--color-ink-secondary)]">
                      {activeStudy.pendingVerificationItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-2 pt-1 font-mono text-xs font-semibold">
                  {activeStudy.repositoryUrl !== null ? (
                    <ExternalLink
                      href={activeStudy.repositoryUrl}
                      className="inline-flex items-center rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] px-3 py-1.5 text-[var(--color-ink-primary)] hover:bg-[var(--color-ochre-folder)]"
                    >
                      Source Repository ↗
                    </ExternalLink>
                  ) : (
                    <span className="inline-flex items-center rounded-[4px] border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] px-3 py-1.5 text-[var(--color-ink-secondary)]">
                      Repository URL: Pending Verification
                    </span>
                  )}

                  {activeStudy.demoUrl !== null ? (
                    <ExternalLink
                      href={activeStudy.demoUrl}
                      className="inline-flex items-center rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3 py-1.5 text-[var(--color-ink-primary)]"
                    >
                      Live Demo ↗
                    </ExternalLink>
                  ) : (
                    <span className="inline-flex items-center rounded-[4px] border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] px-3 py-1.5 text-[var(--color-ink-secondary)]">
                      Live Demo: Prototype Only (Not Deployed)
                    </span>
                  )}

                  {activeStudy.evidenceAndScreenshots.externalLinks?.map((item) => (
                    <ExternalLink
                      key={item.url}
                      href={item.url}
                      className="inline-flex items-center rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-1.5 text-[var(--color-ink-primary)]"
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
