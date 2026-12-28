import { useEffect, useRef } from 'react';
import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';

export interface ContactModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const id = window.setTimeout(() => closeBtnRef.current?.focus(), 10);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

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
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        className="w-full max-w-md overflow-hidden rounded-[var(--radius-window)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] shadow-[var(--shadow-hard-md)]"
      >
        <div className="flex items-center justify-between border-b-2 border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-3 py-2">
          <h2 id="contact-modal-title" className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
            Quick Contact & Verified Channels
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
          <p className="font-mono text-xs font-semibold uppercase tracking-wide text-[var(--color-teal-primary)]">
            {PORTFOLIO_FOUNDATION.roleFocus}
          </p>
          <div className="rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-3 text-sm text-[var(--color-ink-primary)]">
            Direct email, GitHub, and LinkedIn endpoints will activate here once verified handles are provided by the owner in{' '}
            <code className="font-mono text-xs font-semibold">src/data/verified/</code>.
          </div>
          <p className="text-xs text-[var(--color-ink-secondary)]">
            Static Release 1 build preserves privacy: zero unverified URLs, third-party trackers, or form telemetry.
          </p>
        </div>
      </div>
    </div>
  );
}
