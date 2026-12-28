import { useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { APP_DESCRIPTORS } from '../registry.ts';
import type { AppId } from '../../data/verified/types.ts';
import { AppGlyphIcon, AppsGridIcon, TrashBinIcon } from '../../components/icons/OsIcons.tsx';

export interface DesktopIconsProps {
  readonly activeWindowId: AppId | null;
  readonly onOpenApp: (id: AppId) => void;
  readonly onOpenQuickLauncher: () => void;
  readonly onResetWorkspace: () => void;
}

const DESKTOP_SHORTCUT_IDS: readonly AppId[] = [
  'about',
  'projects',
  'terminal',
  'resume',
  'rag-lab',
  'personal'
];

export function DesktopIcons({
  activeWindowId,
  onOpenApp,
  onOpenQuickLauncher,
  onResetWorkspace
}: DesktopIconsProps) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const shortcuts = DESKTOP_SHORTCUT_IDS.map((id) => APP_DESCRIPTORS.find((item) => item.id === id)).filter(
    (item): item is NonNullable<typeof item> => item !== undefined
  );

  const handleShortcutClick = (event: MouseEvent<HTMLButtonElement>, action: () => void) => {
    if (event.detail > 1) {
      return;
    }
    action();
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    const total = shortcuts.length + 2;
    let nextIndex: number | null = null;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (index + 1) % total;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + total) % total;
    }
    if (nextIndex !== null) {
      event.preventDefault();
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <nav
      aria-label="Desktop Shortcuts"
      data-tour-id="desktop-icons"
      className="pointer-events-none relative z-[10] hidden hover:z-[740] focus-within:z-[740] md:flex md:w-[106px] md:shrink-0 md:flex-col md:justify-between md:overflow-y-auto md:px-2 md:py-3 md:pb-20"
    >
      <div className="flex flex-col items-center gap-2">
        {shortcuts.map((app, idx) => {
          const isCurrent = activeWindowId === app.id;
          return (
            <button
              key={app.id}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              onClick={(e) => handleShortcutClick(e, () => onOpenApp(app.id))}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              aria-label={`Open ${app.label}`}
              title={`${app.label} — ${app.shortDescription}`}
              className={`group pointer-events-auto relative flex w-[88px] flex-col items-center gap-1 rounded-[var(--radius-control)] border p-1 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ink-primary)] ${
                isCurrent
                  ? 'border-[var(--color-border-strong)] bg-[#FAF6ED]/85 shadow-[var(--shadow-hard-sm)]'
                  : 'border-transparent hover:border-[var(--color-border-strong)]/60 hover:bg-[#FAF6ED]/60'
              }`}
            >
              <AppGlyphIcon appId={app.id} className="h-9 w-9 drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)]" />
              <span className="max-w-full truncate rounded-[4px] border border-[#2B2723]/25 bg-[#FAF6ED]/92 px-1.5 py-0.5 font-sans text-[11px] font-bold text-[var(--color-ink-primary)]">
                {app.label}
              </span>
              <span
                role="tooltip"
                className="pointer-events-none absolute top-1/2 left-full z-[850] ml-2 hidden w-48 -translate-y-1/2 rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-1 text-left font-sans text-[11px] font-medium text-[var(--color-ink-primary)] opacity-0 shadow-[var(--shadow-hard-sm)] transition-opacity group-hover:block group-hover:opacity-100 group-focus-visible:block group-focus-visible:opacity-100"
              >
                <strong className="block font-bold">{app.label}</strong>
                {app.shortDescription}
              </span>
            </button>
          );
        })}

        <button
          ref={(el) => {
            buttonRefs.current[shortcuts.length] = el;
          }}
          type="button"
          onClick={(e) => handleShortcutClick(e, onOpenQuickLauncher)}
          onKeyDown={(e) => handleKeyDown(shortcuts.length, e)}
          aria-label="Open All Applications & Labs"
          title="All Apps — Search every app, AI studio, and game"
          className="group pointer-events-auto relative flex w-[88px] flex-col items-center gap-1 rounded-[var(--radius-control)] border border-transparent p-1 text-center transition-colors hover:border-[var(--color-border-strong)]/60 hover:bg-[#FAF6ED]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ink-primary)]"
        >
          <AppsGridIcon className="h-9 w-9 drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)]" />
          <span className="max-w-full truncate rounded-[4px] border border-[#2B2723]/25 bg-[#FAF6ED]/92 px-1.5 py-0.5 font-sans text-[11px] font-bold text-[var(--color-ink-primary)]">
            All Apps
          </span>
        </button>
      </div>

      <div className="flex flex-col items-center">
        <button
          ref={(el) => {
            buttonRefs.current[shortcuts.length + 1] = el;
          }}
          type="button"
          onClick={(e) => handleShortcutClick(e, onResetWorkspace)}
          onKeyDown={(e) => handleKeyDown(shortcuts.length + 1, e)}
          aria-label="Reset Desktop Windows"
          title="Reset Desktop — Restore default overlapping desktop windows"
          className="pointer-events-auto flex w-[88px] flex-col items-center gap-1 rounded-[var(--radius-control)] border border-transparent p-1 text-center transition-colors hover:border-[var(--color-border-strong)]/60 hover:bg-[#FAF6ED]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ink-primary)]"
        >
          <TrashBinIcon className="h-8 w-8 drop-shadow-[0_2px_3px_rgba(0,0,0,0.2)]" />
          <span className="max-w-full truncate rounded-[4px] border border-[#2B2723]/25 bg-[#FAF6ED]/92 px-1.5 py-0.5 font-sans text-[11px] font-bold text-[var(--color-ink-primary)]">
            Reset OS
          </span>
        </button>
      </div>
    </nav>
  );
}
