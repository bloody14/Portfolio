import { useRef } from 'react';
import { OWNER_CONTACTS, OWNER_IDENTITY } from '../../data/verified/shell.ts';
import { ExternalLink } from '../../components/ui/ExternalLink.tsx';
import { useModalA11y } from './useModalA11y.ts';

export interface ContactModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useModalA11y(isOpen, dialogRef, onClose, closeBtnRef);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[900] flex items-center justify-center bg-black/30 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        className="w-full max-w-md overflow-hidden rounded-[var(--radius-window)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] shadow-[var(--shadow-hard-md)]"
      >
        <div className="flex items-center justify-between border-b-2 border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-3 py-2">
          <h2 id="contact-modal-title" className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
            {OWNER_IDENTITY.name} — Verified Contact Channels
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close Contact Modal"
            className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] hover:bg-[var(--color-terracotta)] hover:text-[var(--color-ink-inverse)]"
          >
            ×
          </button>
        </div>

        <div className="space-y-3 p-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-[var(--color-teal-primary)]">
              {OWNER_IDENTITY.roleHeadline}
            </p>
            <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)]">
              {OWNER_IDENTITY.educationDegree} · {OWNER_IDENTITY.university} ({OWNER_IDENTITY.graduationYear})
            </p>
          </div>

          <ul className="space-y-2 text-xs">
            <li className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-2">
              <span className="font-mono font-bold text-[var(--color-ink-primary)]">Email</span>
              <ExternalLink
                href={`mailto:${OWNER_CONTACTS.email}`}
                className="font-mono font-semibold text-[var(--color-teal-primary)] underline"
              >
                {OWNER_CONTACTS.email}
              </ExternalLink>
            </li>

            <li className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-2">
              <span className="font-mono font-bold text-[var(--color-ink-primary)]">GitHub</span>
              <ExternalLink
                href={OWNER_CONTACTS.githubUrl}
                className="font-mono font-semibold text-[var(--color-teal-primary)] underline"
              >
                github.com/bloody14 ↗
              </ExternalLink>
            </li>

            <li className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-2">
              <span className="font-mono font-bold text-[var(--color-ink-primary)]">LinkedIn</span>
              <ExternalLink
                href={OWNER_CONTACTS.linkedinUrl}
                className="font-mono font-semibold text-[var(--color-teal-primary)] underline"
              >
                kundan-kumar-95b72824a ↗
              </ExternalLink>
            </li>

            <li className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-2">
              <span className="font-mono font-bold text-[var(--color-ink-primary)]">AssetFlow AI Live</span>
              <ExternalLink
                href={OWNER_CONTACTS.assetFlowLiveUrl}
                className="font-mono font-semibold text-[var(--color-teal-primary)] underline"
              >
                assetflow-ai-web.onrender.com ↗
              </ExternalLink>
            </li>

            <li className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-2">
              <span className="font-mono font-bold text-[var(--color-ink-primary)]">Portfolio Repo</span>
              <ExternalLink
                href={OWNER_CONTACTS.portfolioRepositoryUrl}
                className="font-mono font-semibold text-[var(--color-teal-primary)] underline"
              >
                github.com/bloody14/Portfolio ↗
              </ExternalLink>
            </li>

            <li className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-2">
              <span className="font-mono font-bold text-[var(--color-ink-primary)]">SIH Certificates</span>
              <ExternalLink
                href={OWNER_CONTACTS.sihCertificatesUrl}
                className="font-mono font-semibold text-[var(--color-teal-primary)] underline"
              >
                Participation &amp; Nomination ↗
              </ExternalLink>
            </li>
          </ul>

          <p className="text-xs text-[var(--color-ink-secondary)]">
            All external links pass strict HTTPS/mailto protocol sanitization. Temporary resume download stays inside{' '}
            <code className="font-mono">Resume</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
