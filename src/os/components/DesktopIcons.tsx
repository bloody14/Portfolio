import { useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { APP_DESCRIPTORS } from '../registry.ts';
import type { AppId } from '../../data/verified/types.ts';
import { DesktopFolderIcon } from '../../components/icons/OsIcons.tsx';

export interface DesktopIconsProps {
  readonly activeWindowId: AppId | null;
  readonly onOpenApp: (id: AppId) => void;
  readonly onOpenQuickLauncher: () => void;
}

const DESKTOP_SHORTCUT_IDS: readonly AppId[] = ['about', 'projects', 'terminal', 'resume'];

export function DesktopIcons({
  activeWindowId,
  onOpenApp,
  onOpenQuickLauncher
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
    const total = shortcuts.length + 1;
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
      className="pointer-events-none relative z-[10] hidden md:grid md:grid-cols-2 md:content-start md:gap-3 md:p-5 lg:gap-4"
    >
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
            className={`pointer-events-auto flex h-[88px] w-[84px] flex-col items-center justify-center gap-1.5 rounded-[var(--radius-control)] border-[1.5px] p-1.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)] ${
              isCurrent
                ? 'border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] shadow-[var(--shadow-hard-sm)]'
                : 'border-transparent hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-paper)]'
            }`}
          >
            <DesktopFolderIcon className="h-10 w-12" />
            <span className="max-w-full truncate rounded-[3px] bg-[var(--color-canvas)] px-1 font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
              {app.label}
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
        className="pointer-events-auto flex h-[88px] w-[84px] flex-col items-center justify-center gap-1.5 rounded-[var(--radius-control)] border-[1.5px] border-transparent p-1.5 text-center transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)]"
      >
        <DesktopFolderIcon className="h-10 w-12" />
        <span className="max-w-full truncate rounded-[3px] bg-[var(--color-canvas)] px-1 font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
          All Apps
        </span>
      </button>
    </nav>
  );
}
