import { useEffect, useRef, useState } from 'react';
import { APP_DESCRIPTORS } from '../registry.ts';
import type { WindowInstance } from '../store/useWindowStore.ts';
import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';
import type { AppId } from '../../data/verified/types.ts';
import { BatteryStatusIcon, SearchGlyphIcon, WifiStatusIcon } from '../../components/icons/OsIcons.tsx';

type MenuKey = 'apps' | 'windows' | 'help' | null;

export interface TopMenuBarProps {
  readonly clockLabel: string;
  readonly reducedMotionOverride: boolean;
  readonly windows: Partial<Record<AppId, WindowInstance>>;
  readonly activeWindowId: AppId | null;
  readonly onToggleReducedMotion: () => void;
  readonly onOpenApp: (id: AppId) => void;
  readonly onFocusApp: (id: AppId) => void;
  readonly onMinimizeAll: () => void;
  readonly onResetWorkspace: () => void;
  readonly onOpenQuickLauncher: () => void;
  readonly onOpenContact: () => void;
}

export function TopMenuBar({
  clockLabel,
  reducedMotionOverride,
  windows,
  activeWindowId,
  onToggleReducedMotion,
  onOpenApp,
  onFocusApp,
  onMinimizeAll,
  onResetWorkspace,
  onOpenQuickLauncher,
  onOpenContact
}: TopMenuBarProps) {
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const barRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (openMenu === null) {
      return;
    }
    const handlePointerDown = (event: PointerEvent) => {
      if (barRef.current !== null && !barRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const openWindowList = Object.values(windows).filter((w): w is WindowInstance => w !== undefined);
  const activeDescriptor = APP_DESCRIPTORS.find((item) => item.id === activeWindowId);

  return (
    <header
      ref={barRef}
      aria-label="OS Menu Bar"
      className="relative z-[600] flex h-[var(--bar-height)] shrink-0 items-center justify-between gap-2 border-b-2 border-[var(--color-border-strong)] bg-[var(--color-teal-bar)] px-3 font-mono text-xs font-semibold text-[var(--color-ink-primary)]"
    >
      <div className="flex min-w-0 items-center gap-1 sm:gap-2">
        <span className="inline-flex items-center gap-1.5 pr-1 font-bold">
          <span
            aria-hidden="true"
            className="inline-block h-3 w-3 rounded-[3px] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)]"
          />
          <span className="truncate">{PORTFOLIO_FOUNDATION.productName}</span>
        </span>

        {activeDescriptor ? (
          <span className="hidden lg:inline text-[var(--color-ink-primary)]">
            — {activeDescriptor.label}
          </span>
        ) : null}

        <div className="relative ml-1 hidden md:flex items-center gap-1">
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'apps'}
              aria-haspopup="menu"
              onClick={() => setOpenMenu((cur) => (cur === 'apps' ? null : 'apps'))}
              className="rounded-[var(--radius-control)] px-2 py-1 hover:bg-[var(--color-teal-tint)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
            >
              Apps
            </button>
            {openMenu === 'apps' ? (
              <div
                role="menu"
                aria-label="Applications Menu"
                className="absolute top-full left-0 z-[800] mt-1.5 w-60 rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-1.5 shadow-[var(--shadow-hard-md)]"
              >
                {APP_DESCRIPTORS.slice(0, 4).map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onOpenApp(app.id);
                      setOpenMenu(null);
                    }}
                    className="flex w-full items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-teal-tint)]"
                  >
                    <span>{app.label}</span>
                    <span className="text-[11px] font-normal text-[var(--color-ink-secondary)]">Release 1</span>
                  </button>
                ))}
                <div className="my-1 border-t border-[var(--color-border-subtle)]" />
                <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)]">
                  Studios (Planned)
                </p>
                {APP_DESCRIPTORS.slice(4).map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onOpenApp(app.id);
                      setOpenMenu(null);
                    }}
                    className="flex w-full items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-xs font-medium text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-beige)]"
                  >
                    <span>{app.label}</span>
                    <span className="text-[11px] text-[var(--color-ink-secondary)]">Open</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'windows'}
              aria-haspopup="menu"
              onClick={() => setOpenMenu((cur) => (cur === 'windows' ? null : 'windows'))}
              className="rounded-[var(--radius-control)] px-2 py-1 hover:bg-[var(--color-teal-tint)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
            >
              Windows ({openWindowList.length})
            </button>
            {openMenu === 'windows' ? (
              <div
                role="menu"
                aria-label="Open Windows Menu"
                className="absolute top-full left-0 z-[800] mt-1.5 w-60 rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-1.5 shadow-[var(--shadow-hard-md)]"
              >
                {openWindowList.length === 0 ? (
                  <p className="px-2.5 py-1.5 text-xs text-[var(--color-ink-secondary)]">No windows open</p>
                ) : (
                  openWindowList.map((win) => (
                    <button
                      key={win.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onFocusApp(win.id);
                        setOpenMenu(null);
                      }}
                      className="flex w-full items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-teal-tint)]"
                    >
                      <span className="truncate">{win.title}</span>
                      <span className="ml-2 text-[11px] text-[var(--color-ink-secondary)]">
                        {win.isMinimized ? 'Min' : activeWindowId === win.id ? 'Active' : 'Open'}
                      </span>
                    </button>
                  ))
                )}
                <div className="my-1 border-t border-[var(--color-border-subtle)]" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onMinimizeAll();
                    setOpenMenu(null);
                  }}
                  className="block w-full rounded-[4px] px-2.5 py-1.5 text-left text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-beige)]"
                >
                  Minimize All Windows
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onResetWorkspace();
                    setOpenMenu(null);
                  }}
                  className="block w-full rounded-[4px] px-2.5 py-1.5 text-left text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-beige)]"
                >
                  Reset Desktop Layout
                </button>
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'help'}
              aria-haspopup="menu"
              onClick={() => setOpenMenu((cur) => (cur === 'help' ? null : 'help'))}
              className="rounded-[var(--radius-control)] px-2 py-1 hover:bg-[var(--color-teal-tint)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
            >
              Help
            </button>
            {openMenu === 'help' ? (
              <div
                role="menu"
                aria-label="Workspace Help Menu"
                className="absolute top-full left-0 z-[800] mt-1.5 w-64 rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-2 shadow-[var(--shadow-hard-md)]"
              >
                <p className="px-2 py-1 text-xs font-normal text-[var(--color-ink-secondary)]">
                  Drag windows by title bar, resize bottom-right corner, or press Ctrl/Cmd+K for quick search.
                </p>
                <div className="my-1 border-t border-[var(--color-border-subtle)]" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onOpenContact();
                    setOpenMenu(null);
                  }}
                  className="block w-full rounded-[4px] px-2 py-1.5 text-left text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-teal-tint)]"
                >
                  Open Quick Contact
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <span className="hidden sm:inline-flex items-center gap-2" aria-hidden="true">
          <BatteryStatusIcon />
          <WifiStatusIcon />
        </span>

        <button
          type="button"
          onClick={onOpenQuickLauncher}
          aria-label="Search applications (Ctrl+K)"
          title="Quick Launcher (Ctrl/Cmd+K)"
          className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-2 py-1 text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
        >
          <SearchGlyphIcon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Search</span>
        </button>

        <button
          type="button"
          onClick={onToggleReducedMotion}
          aria-pressed={reducedMotionOverride}
          className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-2 py-1 text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-paper)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
        >
          Motion: {reducedMotionOverride ? 'Reduced' : 'Auto'}
        </button>

        <span aria-label="System clock" className="tabular-nums">
          {clockLabel}
        </span>
      </div>
    </header>
  );
}
