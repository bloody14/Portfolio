import {
  OWNER_ACHIEVEMENTS,
  OWNER_CONTACTS,
  OWNER_IDENTITY
} from '../../data/verified/shell.ts';
import { ExternalLink } from '../../components/ui/ExternalLink.tsx';
import { resolveAppAssetUrl, sanitizeLocalPdfPath } from '../../lib/urlSafety.ts';

export function ResumeApp() {
  const validatedPdfPath =
    OWNER_CONTACTS.resumePdfUrl !== null ? sanitizeLocalPdfPath(OWNER_CONTACTS.resumePdfUrl) : null;
  const safeResumePdfHref = validatedPdfPath !== null ? resolveAppAssetUrl(validatedPdfPath) : null;
  return (
    <div className="os-scrollbar space-y-4 overflow-y-auto p-4 sm:p-5">
      <section className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-4 shadow-[1px_1px_0px_#2B2723]">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--color-teal-primary)]">
              {OWNER_IDENTITY.roleHeadline}
            </p>
            <h2 className="mt-0.5 text-xl font-bold text-[var(--color-ink-primary)]">
              {OWNER_IDENTITY.name} — Credentials &amp; Resume
            </h2>
          </div>

          {safeResumePdfHref !== null ? (
            <a
              href={safeResumePdfHref}
              download={OWNER_CONTACTS.resumeDownloadFilename}
              className="inline-flex items-center rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723] hover:bg-[var(--color-ochre-tint)]"
            >
              Download Temporary Resume (PDF) ↓
            </a>
          ) : (
            <span className="rounded-full border border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-ink-primary)]">
              Resume PDF Slot Reserved
            </span>
          )}
        </div>

        <div className="mt-3 grid gap-2.5 text-sm sm:grid-cols-3">
          <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] p-2.5">
            <span className="block font-mono text-xs font-bold uppercase text-[var(--color-ink-secondary)]">
              Degree
            </span>
            <span className="font-semibold text-[var(--color-ink-primary)]">{OWNER_IDENTITY.educationDegree}</span>
          </div>
          <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] p-2.5">
            <span className="block font-mono text-xs font-bold uppercase text-[var(--color-ink-secondary)]">
              University
            </span>
            <span className="font-semibold text-[var(--color-ink-primary)]">{OWNER_IDENTITY.university}</span>
          </div>
          <div className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] p-2.5">
            <span className="block font-mono text-xs font-bold uppercase text-[var(--color-ink-secondary)]">
              Expected Graduation
            </span>
            <span className="font-semibold text-[var(--color-ink-primary)]">{OWNER_IDENTITY.graduationYear}</span>
          </div>
        </div>
      </section>

      <section aria-label="Achievements" className="space-y-2.5">
        <h3 className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--color-teal-primary)]">
          Smart India Hackathon — Recognition &amp; Certificates
        </h3>
        {OWNER_ACHIEVEMENTS.map((ach) => (
          <article
            key={ach.id}
            className="space-y-2.5 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-base font-bold text-[var(--color-ink-primary)]">{ach.title}</h4>
              <span className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                {ach.teamName}
              </span>
            </div>
            <p className="font-mono text-sm font-semibold text-[var(--color-ink-primary)]">
              Recognition: {ach.distinction}
            </p>
            <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)]">{ach.scopeNote}</p>
            <div className="flex flex-wrap gap-2 pt-1 font-mono text-xs font-semibold">
              {ach.links.map((item) => (
                <ExternalLink
                  key={item.url}
                  href={item.url}
                  className="inline-flex items-center rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-2.5 py-1 text-[var(--color-ink-primary)] hover:bg-[var(--color-ochre-tint)]"
                >
                  {item.label} ↗
                </ExternalLink>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-[var(--radius-control)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/65 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
            {safeResumePdfHref !== null
              ? 'Temporary Resume Attached (Will Be Revised Later)'
              : 'Resume PDF Space Reserved'}
          </p>
          {safeResumePdfHref !== null ? (
            <span className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-ochre-tint)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-ink-primary)]">
              {safeResumePdfHref} → {OWNER_CONTACTS.resumeDownloadFilename}
            </span>
          ) : null}
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
          {safeResumePdfHref !== null
            ? 'This PDF reflects an earlier resume snapshot preserved unmodified as a temporary download while an updated AI/ML & Backend Engineering version is prepared. Updating the hosted /resume.pdf asset swaps the download cleanly without code edits.'
            : 'The downloadable PDF button stays intentionally hidden until a verified resume file is supplied.'}
        </p>
      </section>
    </div>
  );
}
