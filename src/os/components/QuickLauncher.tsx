import { useEffect, useRef, useState } from 'react';
import { APP_DESCRIPTORS } from '../registry.ts';
import type { AppId } from '../../data/verified/types.ts';
import { AppGlyphIcon, SearchGlyphIcon } from '../../components/icons/OsIcons.tsx';

export interface QuickLauncherProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSelectApp: (id: AppId) => void;
  readonly onOpenSettings?: () => void;
}

export function QuickLauncher({ isOpen, onClose, onSelectApp, onOpenSettings }: QuickLauncherProps) {
  if (!isOpen) {
    return null;
  }
  return <QuickLauncherDialog onClose={onClose} onSelectApp={onSelectApp} onOpenSettings={onOpenSettings} />;
}

function QuickLauncherDialog({
  onClose,
  onSelectApp,
  onOpenSettings
}: {
  readonly onClose: () => void;
  readonly onSelectApp: (id: AppId) => void;
  readonly onOpenSettings?: (() => void) | undefined;
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const focusId = window.setTimeout(() => inputRef.current?.focus(), 10);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = APP_DESCRIPTORS.filter((app) => {
    if (normalizedQuery === '') {
      return true;
    }
    return (
      app.label.toLowerCase().includes(normalizedQuery) ||
      app.windowTitle.toLowerCase().includes(normalizedQuery) ||
      app.shortDescription.toLowerCase().includes(normalizedQuery) ||
      app.id.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div
      className="fixed inset-0 z-[900] flex items-start justify-center bg-black/35 p-4 pt-14 sm:pt-20"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-launcher-title"
        className="w-full max-w-lg overflow-hidden rounded-[var(--radius-window)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] shadow-[var(--shadow-hard-md)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border-strong)] bg-[#EFE8D8] px-3.5 py-2.5">
          <h2 id="quick-launcher-title" className="font-sans text-xs font-bold text-[var(--color-ink-primary)] sm:text-sm">
            Apps Launcher — Explore All Programs
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick Launcher"
            className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] hover:bg-[var(--color-terracotta)] hover:text-[var(--color-ink-inverse)]"
          >
            Esc
          </button>
        </div>

        <div className="border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-3">
          <label htmlFor="quick-launcher-search" className="sr-only">
            Filter applications
          </label>
          <div className="flex items-center gap-2 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2.5 py-1.5">
            <SearchGlyphIcon className="h-4 w-4 shrink-0" />
            <input
              id="quick-launcher-search"
              ref={inputRef}
              type="text"
              maxLength={64}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search apps, AI labs, games, music, terminal…"
              className="w-full bg-transparent font-sans text-sm text-[var(--color-ink-primary)] outline-none placeholder:text-[var(--color-ink-secondary)]"
            />
          </div>
        </div>

        <div className="os-scrollbar max-h-80 overflow-y-auto p-2.5">
          {filtered.length === 0 ? (
            <p className="p-3 font-mono text-xs text-[var(--color-ink-secondary)]">
              No matching OS module found.
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((app) => (
                <li key={app.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectApp(app.id);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-[var(--radius-control)] border border-transparent px-2.5 py-2 text-left hover:border-[var(--color-border-strong)] hover:bg-[var(--color-teal-tint)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <AppGlyphIcon appId={app.id} className="h-7 w-7 shrink-0" />
                      <span className="min-w-0">
                        <span className="block truncate font-sans text-xs font-bold text-[var(--color-ink-primary)]">
                          {app.label}
                        </span>
                        <span className="block truncate text-xs text-[var(--color-ink-secondary)]">
                          {app.shortDescription}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-ink-primary)]">
                      {app.shortcutCategory === 'core'
                        ? 'Portfolio'
                        : app.shortcutCategory === 'personal'
                          ? 'Personal'
                          : 'AI / Sys'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {onOpenSettings !== undefined ? (
            <div className="mt-2 border-t border-[var(--color-border-subtle)] pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="flex w-full items-center justify-between rounded-[var(--radius-control)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] px-3 py-2 text-left text-xs font-bold text-[var(--color-ink-primary)] hover:border-[var(--color-border-strong)]"
              >
                <span>Wallpapers & Display Settings</span>
                <span className="font-mono text-[11px] font-semibold text-[var(--color-teal-primary)]">Customize →</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
