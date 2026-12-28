import { useState } from 'react';
import { EDITABLE_OWNER_CONTENT } from '../../data/verified/ownerContent.ts';
import { DRAFT_PROJECT_CASE_STUDIES } from '../../data/verified/candidateCaseStudies.ts';
import { OWNER_CONTACTS, OWNER_IDENTITY, PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';
import { TECHNICAL_EXPERTISE_GROUPS, type SkillMaturityLevel } from '../../data/verified/expertise.ts';
import { OWNER_PROFILE_CONFIG } from '../../data/verified/profile.ts';
import type { AppId } from '../../data/verified/types.ts';
import {
  AppGlyphIcon,
  ContactMailIcon,
  DesktopFolderIcon
} from '../../components/icons/OsIcons.tsx';
import { ExternalLink } from '../../components/ui/ExternalLink.tsx';
import { sanitizeLocalPdfPath } from '../../lib/urlSafety.ts';
import { OwnerPortraitFrame } from '../../components/ui/OwnerPortraitFrame.tsx';
import { ConceptVisualCard } from '../../components/ui/ConceptVisualCard.tsx';

export interface AboutAppProps {
  readonly onOpenApp?: (id: AppId) => void;
  readonly onOpenContact?: () => void;
}

type FinderSection = 'overview' | 'bio' | 'expertise';
type MaturityFilter = 'all' | SkillMaturityLevel;

const MATURITY_BADGE_STYLE: Readonly<Record<SkillMaturityLevel, { readonly label: string; readonly cls: string }>> = {
  implemented: {
    label: 'Implemented',
    cls: 'border-[var(--color-border-strong)] bg-[var(--color-sage-tint)] text-[var(--color-ink-primary)]'
  },
  familiar: {
    label: 'Familiar Concept',
    cls: 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] text-[var(--color-ink-primary)]'
  },
  exploring: {
    label: 'Exploring',
    cls: 'border-[var(--color-border-subtle)] bg-[var(--color-ochre-tint)] text-[var(--color-ink-primary)]'
  }
};

export function AboutApp({ onOpenApp, onOpenContact }: AboutAppProps) {
  const [section, setSection] = useState<FinderSection>('overview');
  const [selectedDomainId, setSelectedDomainId] = useState<string>('deep-learning');
  const [maturityFilter, setMaturityFilter] = useState<MaturityFilter>('all');

  const safeResumePdfHref =
    OWNER_CONTACTS.resumePdfUrl !== null ? sanitizeLocalPdfPath(OWNER_CONTACTS.resumePdfUrl) : null;

  const selectedDomain =
    TECHNICAL_EXPERTISE_GROUPS.find((group) => group.id === selectedDomainId) ??
    TECHNICAL_EXPERTISE_GROUPS[0]!;

  return (
    <div className="flex h-full min-h-[380px] flex-col sm:flex-row">
      <aside
        aria-label="Finder Sidebar"
        className="flex shrink-0 flex-col gap-3 border-b border-[var(--color-border-strong)] bg-[#EFE8D8]/75 p-3.5 sm:w-52 sm:border-r sm:border-b-0"
      >
        <div className="flex flex-col items-center gap-2 rounded-[var(--radius-control)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-2.5 text-center shadow-[1px_1px_0px_#2B2723]">
          <OwnerPortraitFrame
            src={OWNER_PROFILE_CONFIG.portraitSrc}
            alt={OWNER_PROFILE_CONFIG.portraitAlt}
            sizeClass="h-24 w-24 sm:h-28 sm:w-28"
          />
          <div className="space-y-0.5">
            <p className="font-sans text-sm font-bold text-[var(--color-ink-primary)]">{OWNER_IDENTITY.name}</p>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-[var(--color-teal-primary)]">
              AI &amp; Backend Eng.
            </p>
            <p className="font-mono text-xs text-[var(--color-ink-secondary)]">NIMS Univ. &apos;27</p>
          </div>
        </div>

        <nav aria-label="Finder Places" className="flex flex-col gap-1">
          {(
            [
              { id: 'overview', label: 'Overview', appIcon: 'about' },
              { id: 'bio', label: 'About & Focus', appIcon: 'resume' },
              { id: 'expertise', label: 'Expertise (A–I)', appIcon: 'llm-studio' }
            ] as const
          ).map((navItem) => (
            <button
              key={navItem.id}
              type="button"
              onClick={() => setSection(navItem.id)}
              className={`flex items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-left font-sans text-sm font-semibold transition-colors ${
                section === navItem.id
                  ? 'bg-[var(--color-surface-paper)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                  : 'text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)]/70'
              }`}
            >
              <AppGlyphIcon appId={navItem.appIcon} className="h-4 w-4 shrink-0" />
              <span>{navItem.label}</span>
            </button>
          ))}

          <div className="my-1 border-t border-[var(--color-border-subtle)]" />

          <button
            type="button"
            onClick={() => onOpenApp?.('projects')}
            className="flex items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-left font-sans text-sm font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)]/70"
          >
            <AppGlyphIcon appId="projects" className="h-4 w-4 shrink-0" />
            <span>
              Projects ({PORTFOLIO_FOUNDATION.verifiedProjects.length} Verified · {DRAFT_PROJECT_CASE_STUDIES.length}{' '}
              Drafts)
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenApp?.('backend-studio')}
            className="flex items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-left font-sans text-sm font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)]/70"
          >
            <AppGlyphIcon appId="backend-studio" className="h-4 w-4 shrink-0" />
            <span>Backend &amp; DevOps</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenApp?.('personal')}
            className="flex items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-left font-sans text-sm font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)]/70"
          >
            <AppGlyphIcon appId="personal" className="h-4 w-4 shrink-0" />
            <span>Personal Corner</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenContact?.()}
            className="flex items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-left font-sans text-sm font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)]/70"
          >
            <ContactMailIcon className="h-4 w-4 shrink-0" />
            <span>Contact</span>
          </button>
        </nav>
      </aside>

      <div className="os-scrollbar flex min-w-0 flex-1 flex-col justify-between gap-4 overflow-y-auto bg-[var(--color-surface-paper)] p-4 sm:p-5">
        {section === 'overview' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-3">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--color-teal-primary)]">
                  {OWNER_IDENTITY.heroBadge}
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-ink-primary)]">
                  {OWNER_IDENTITY.name}
                </h2>
              </div>
              <span className="rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                {OWNER_IDENTITY.educationDegree} · {OWNER_IDENTITY.graduationYear}
              </span>
            </div>

            <div className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/85 p-3.5 shadow-[1px_1px_0px_#2B2723]">
              <p className="text-base font-bold leading-snug text-[var(--color-ink-primary)] sm:text-lg">
                {OWNER_IDENTITY.heroTagline}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                {OWNER_IDENTITY.university} · Focused on reliable backend APIs, deep learning &amp; neural architectures,
                RAG systems, bounded AI agents, and production-oriented engineering workflows.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onOpenApp?.('projects')}
                className="rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-3.5 py-2 font-mono text-sm font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]"
              >
                Explore Projects
              </button>
              <ExternalLink
                href={OWNER_CONTACTS.githubUrl}
                className="inline-flex items-center rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-3.5 py-2 font-mono text-sm font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723] hover:bg-[var(--color-teal-tint)]"
              >
                GitHub Profile ↗
              </ExternalLink>
              <button
                type="button"
                onClick={() => onOpenContact?.()}
                className="rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3.5 py-2 font-mono text-sm font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]"
              >
                Contact Me
              </button>
              {safeResumePdfHref !== null ? (
                <a
                  href={safeResumePdfHref}
                  download={OWNER_CONTACTS.resumeDownloadFilename}
                  className="inline-flex items-center rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-sage-tint)] px-3.5 py-2 font-mono text-sm font-bold text-[var(--color-ink-primary)] hover:bg-[var(--color-ochre-tint)]"
                >
                  Resume (Temp PDF) ↓
                </a>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setSection('expertise')}
                className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3 text-left transition-colors hover:bg-[var(--color-surface-beige)]/70"
              >
                <DesktopFolderIcon className="h-7 w-8 shrink-0" />
                <span>
                  <span className="block font-mono text-sm font-bold text-[var(--color-ink-primary)]">
                    Technical Expertise (A–I)
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    Deep Learning, GenAI/LLM, RAG, Agents, Backend, DB &amp; DevOps Basics.
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenApp?.('resume')}
                className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3 text-left transition-colors hover:bg-[var(--color-surface-beige)]/70"
              >
                <AppGlyphIcon appId="resume" className="h-7 w-7 shrink-0" />
                <span>
                  <span className="block font-mono text-sm font-bold text-[var(--color-ink-primary)]">
                    SIH Credentials &amp; Resume
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    Team NEXROUTE · SIH Participation &amp; Nomination Certificates.
                  </span>
                </span>
              </button>
            </div>

            <section
              aria-label="New Visitor Guide"
              className="space-y-2.5 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]/35 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--color-teal-primary)]">
                  First-Time Visitor Guide — How to Use This Portfolio OS
                </h3>
                <span className="font-mono text-xs text-[var(--color-ink-secondary)]">No CLI needed</span>
              </div>
              <div className="grid gap-2.5 text-sm sm:grid-cols-2">
                <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] p-2.5">
                  <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">1. Arrange Windows</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    Drag any window title bar to reposition it. Use Red (Close), Yellow (Minimize to Dock), or Green
                    (Maximize to full view).
                  </p>
                </div>
                <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] p-2.5">
                  <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">2. Launch Any App</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    Click left Desktop icons, the bottom Dock, or press Ctrl/Cmd+K (Search) to open Projects, Expertise,
                    Resume, or AI Studios.
                  </p>
                </div>
                <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] p-2.5">
                  <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">3. Explore Interactive Labs</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    Open Backend &amp; DevOps Studio, RAG Studio, Agent Lab, or LLM Lab and toggle between plain Explore
                    Mode and Technical Mode.
                  </p>
                </div>
                <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] p-2.5">
                  <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">4. Themes &amp; Mobile</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    Switch themes (including dark Dusk Cosmic) in Top Bar Settings. On phones, tap ← Home in the top
                    bar anytime.
                  </p>
                </div>
              </div>
            </section>
          </div>
        ) : null}

        {section === 'bio' ? (
          <div className="space-y-3.5">
            <div className="border-b border-[var(--color-border-subtle)] pb-2.5">
              <p className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--color-teal-primary)]">
                {OWNER_IDENTITY.educationDegree} · {OWNER_IDENTITY.university} ({OWNER_IDENTITY.graduationYear})
              </p>
              <h2 className="mt-1 text-xl font-bold text-[var(--color-ink-primary)]">
                Engineering Background &amp; Philosophy
              </h2>
            </div>

            <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/60 p-4 text-sm leading-relaxed text-[var(--color-ink-primary)] sm:text-base">
              {OWNER_IDENTITY.aboutParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <section
              aria-label="Editable Owner Skills & Content Readiness"
              className="space-y-2.5 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--color-teal-primary)]">
                  Skills &amp; Profile Verification Status
                </h3>
                <span className="font-mono text-xs text-[var(--color-ink-secondary)]">
                  Portfolio React/Tailwind UI ≠ Claimed Owner Skill
                </span>
              </div>
              <div className="grid gap-2 text-xs sm:grid-cols-2">
                {[
                  EDITABLE_OWNER_CONTENT.skills.aiMlSkills,
                  EDITABLE_OWNER_CONTENT.skills.backendEngineeringSkills,
                  EDITABLE_OWNER_CONTENT.skills.databases,
                  EDITABLE_OWNER_CONTENT.skills.devopsAndCloud,
                  EDITABLE_OWNER_CONTENT.skills.frontendTechnologies,
                  EDITABLE_OWNER_CONTENT.skills.coreComputerScience
                ].map((bucket) => (
                  <div
                    key={bucket.label}
                    className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/65 p-2.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono font-bold text-[var(--color-ink-primary)]">{bucket.label}</span>
                      <span className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-ochre-tint)] px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                        Pending Proof
                      </span>
                    </div>
                    <p className="mt-1 text-[var(--color-ink-secondary)]">{bucket.pendingConfirmationNotes}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : null}

        {section === 'expertise' ? (
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-2.5">
              <div>
                <h2 className="text-lg font-bold text-[var(--color-ink-primary)] sm:text-xl">
                  Technical Expertise Explorer (Domains A–I)
                </h2>
                <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)] sm:text-sm">
                  Explicitly distinguishes implemented tooling, familiar concepts, and active exploration — no fake
                  proficiency meters.
                </p>
              </div>
              <div role="group" aria-label="Filter by maturity" className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'implemented', label: 'Implemented' },
                    { id: 'familiar', label: 'Familiar' },
                    { id: 'exploring', label: 'Exploring' }
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMaturityFilter(item.id)}
                    className={`rounded-[4px] border px-2.5 py-1 font-mono text-xs font-bold transition-colors ${
                      maturityFilter === item.id
                        ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] text-[var(--color-ink-primary)]'
                        : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] text-[var(--color-ink-secondary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Expertise Categories">
              {TECHNICAL_EXPERTISE_GROUPS.map((group) => {
                const isSelected = selectedDomain.id === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedDomainId(group.id)}
                    className={`rounded-[4px] border px-2.5 py-1.5 font-mono text-xs font-bold transition-colors ${
                      isSelected
                        ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                        : group.highlight
                          ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)]/65 text-[var(--color-ink-primary)] hover:bg-[var(--color-ochre-tint)]'
                          : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] text-[var(--color-ink-primary)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    {group.code}. {group.title}
                  </button>
                );
              })}
            </div>

            <section
              aria-label={`${selectedDomain.code}. ${selectedDomain.title}`}
              className="space-y-3 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/60 p-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[var(--color-ink-primary)] sm:text-lg">
                    {selectedDomain.code}. {selectedDomain.title}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">{selectedDomain.summary}</p>
                </div>
                {selectedDomain.relatedStudioId !== undefined ? (
                  <button
                    type="button"
                    onClick={() => onOpenApp?.(selectedDomain.relatedStudioId!)}
                    className="shrink-0 rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--color-teal-primary)] shadow-[1px_1px_0px_#2B2723]"
                  >
                    Open Interactive Studio →
                  </button>
                ) : null}
              </div>

              <ConceptVisualCard kind={selectedDomain.visualConcept} />

              <div className="space-y-3">
                {selectedDomain.subgroups.map((subgroup) => {
                  const visibleItems = subgroup.items.filter((item) =>
                    maturityFilter === 'all' ? true : item.maturity === maturityFilter
                  );
                  if (visibleItems.length === 0) {
                    return null;
                  }
                  return (
                    <div
                      key={subgroup.title}
                      className="rounded-[var(--radius-control)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] p-3"
                    >
                      <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">{subgroup.title}</p>
                      <ul className="mt-2 flex flex-wrap gap-1.5">
                        {visibleItems.map((skill) => {
                          const badge = MATURITY_BADGE_STYLE[skill.maturity];
                          return (
                            <li
                              key={skill.label}
                              title={`${skill.label} (${badge.label})`}
                              className={`inline-flex items-center gap-1 rounded-[4px] border px-2.5 py-1 text-xs font-semibold ${badge.cls}`}
                            >
                              <span>{skill.label}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-3">
          <span className="font-mono text-xs font-semibold text-[var(--color-ink-secondary)]">
            {PORTFOLIO_FOUNDATION.tagline}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenApp?.('projects')}
              className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-3 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]"
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => onOpenApp?.('rag-lab')}
              className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)]"
            >
              AI Studios
            </button>
            <button
              type="button"
              onClick={() => onOpenApp?.('resume')}
              className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)]"
            >
              Resume &amp; SIH
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
