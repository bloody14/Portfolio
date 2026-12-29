import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { APP_DESCRIPTORS } from '../registry.ts';
import type { WindowInstance } from '../store/useWindowStore.ts';
import { WALLPAPER_OPTIONS, type WallpaperTheme } from '../store/usePreferencesStore.ts';
import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';
import type { AppId } from '../../data/verified/types.ts';
import { BatteryStatusIcon, SearchGlyphIcon, WifiStatusIcon } from '../../components/icons/OsIcons.tsx';

function handleMenuArrowNavigation(event: ReactKeyboardEvent<HTMLDivElement>) {
  const items = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"], [role="menuitemradio"]')
  );
  if (items.length === 0) {
    return;
  }
  const activeIdx = items.findIndex((el) => el === document.activeElement);
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    const next = activeIdx < 0 ? 0 : (activeIdx + 1) % items.length;
    items[next]?.focus();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    const prev = activeIdx <= 0 ? items.length - 1 : activeIdx - 1;
    items[prev]?.focus();
  } else if (event.key === 'Home') {
    event.preventDefault();
    items[0]?.focus();
  } else if (event.key === 'End') {
    event.preventDefault();
    items[items.length - 1]?.focus();
  }
}

type MenuKey = 'apps' | 'windows' | 'wallpaper' | 'help' | null;

export interface TopMenuBarProps {
  readonly clockLabel: string;
  readonly reducedMotionOverride: boolean;
  readonly wallpaperTheme: WallpaperTheme;
  readonly windows: Partial<Record<AppId, WindowInstance>>;
  readonly activeWindowId: AppId | null;
  readonly onToggleReducedMotion: () => void;
  readonly onSelectWallpaper: (theme: WallpaperTheme) => void;
  readonly onOpenSettings: () => void;
  readonly onOpenApp: (id: AppId) => void;
  readonly onFocusApp: (id: AppId) => void;
  readonly onMinimizeAll: () => void;
  readonly onResetWorkspace: () => void;
  readonly onReopenWelcome: () => void;
  readonly onStartTour?: () => void;
  readonly onOpenQuickLauncher: () => void;
  readonly onOpenAssistant?: () => void;
  readonly onOpenContact: () => void;
}

export function TopMenuBar({
  clockLabel,
  reducedMotionOverride,
  wallpaperTheme,
  windows,
  activeWindowId,
  onToggleReducedMotion,
  onSelectWallpaper,
  onOpenSettings,
  onOpenApp,
  onFocusApp,
  onMinimizeAll,
  onResetWorkspace,
  onReopenWelcome,
  onStartTour,
  onOpenQuickLauncher,
  onOpenAssistant,
  onOpenContact
}: TopMenuBarProps) {
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const barRef = useRef<HTMLElement | null>(null);
  const menuTriggerRefs = useRef<Partial<Record<Exclude<MenuKey, null>, HTMLButtonElement | null>>>({});

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    const syncFs = () => setIsFullscreen(document.fullscreenElement !== null);
    syncFs();
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  useEffect(() => {
    if (openMenu === null) {
      return;
    }
    const focusTimer = window.setTimeout(() => {
      const firstItem = barRef.current?.querySelector<HTMLElement>(
        '[role="menu"] [role="menuitem"], [role="menu"] [role="menuitemradio"]'
      );
      firstItem?.focus();
    }, 10);
    const handlePointerDown = (event: PointerEvent) => {
      if (barRef.current !== null && !barRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const prev = openMenu;
        setOpenMenu(null);
        menuTriggerRefs.current[prev]?.focus();
      } else if (event.key === 'Tab') {
        setOpenMenu(null);
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        const order: readonly Exclude<MenuKey, null>[] = ['apps', 'windows', 'wallpaper', 'help'];
        const idx = order.indexOf(openMenu);
        if (idx >= 0) {
          event.preventDefault();
          const delta = event.key === 'ArrowRight' ? 1 : -1;
          const next = order[(idx + delta + order.length) % order.length]!;
          setOpenMenu(next);
        }
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const openWindowList = Object.values(windows).filter((w): w is WindowInstance => w !== undefined);
  const activeDescriptor = APP_DESCRIPTORS.find((item) => item.id === activeWindowId);

  const handleFullScreenToggle = () => {
    if (typeof document === 'undefined') {
      return;
    }
    if (document.fullscreenElement !== null) {
      void document.exitFullscreen?.();
    } else {
      void document.documentElement.requestFullscreen?.().catch(() => {
        // Ignore if browser policy denies fullscreen
      });
    }
  };

  return (
    <header
      ref={barRef}
      aria-label="OS Menu Bar"
      className="relative z-[750] flex h-[var(--bar-height)] shrink-0 items-center justify-between gap-2 border-b border-[var(--color-border-strong)]/45 bg-[#F4EFE4]/92 px-3 font-sans text-xs font-semibold text-[var(--color-ink-primary)] backdrop-blur-sm"
    >
      <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
        <span className="inline-flex min-w-0 shrink items-center gap-1.5 pr-1 font-bold">
          <span
            aria-hidden="true"
            className="inline-block h-3 w-3 shrink-0 rounded-[3px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)]"
          />
          <span className="truncate md:hidden">Dev OS</span>
          <span className="hidden truncate md:inline lg:hidden">Dev OS</span>
          <span className="hidden truncate lg:inline">{PORTFOLIO_FOUNDATION.productName}</span>
        </span>

        {activeDescriptor ? (
          <span className="hidden xl:inline shrink-0 font-medium text-[var(--color-ink-secondary)]">
            — {activeDescriptor.label}
          </span>
        ) : null}

        <div className="relative ml-1 hidden md:flex items-center gap-0.5">
          <div className="relative">
            <button
              ref={(el) => {
                menuTriggerRefs.current.apps = el;
              }}
              type="button"
              aria-expanded={openMenu === 'apps'}
              aria-haspopup="menu"
              onClick={() => setOpenMenu((cur) => (cur === 'apps' ? null : 'apps'))}
              className="whitespace-nowrap shrink-0 rounded-[5px] px-2 py-1 hover:bg-[#E2D9C6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
            >
              Apps
            </button>
            {openMenu === 'apps' ? (
              <div
                role="menu"
                aria-label="Applications Menu"
                onKeyDown={handleMenuArrowNavigation}
                className="absolute top-full left-0 z-[800] mt-1.5 w-64 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-1.5 shadow-[var(--shadow-hard-md)]"
              >
                {APP_DESCRIPTORS.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onOpenApp(app.id);
                      setOpenMenu(null);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-[4px] px-2.5 py-1.5 text-left text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-teal-tint)]"
                  >
                    <span>{app.label}</span>
                    <span className="font-mono text-[10px] font-medium uppercase text-[var(--color-ink-secondary)]">
                      {app.shortcutCategory === 'core'
                        ? 'Core'
                        : app.shortcutCategory === 'personal'
                          ? 'Personal'
                          : 'AI/Sys'}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button
              ref={(el) => {
                menuTriggerRefs.current.windows = el;
              }}
              type="button"
              aria-expanded={openMenu === 'windows'}
              aria-haspopup="menu"
              onClick={() => setOpenMenu((cur) => (cur === 'windows' ? null : 'windows'))}
              className="whitespace-nowrap shrink-0 rounded-[5px] px-2 py-1 hover:bg-[#E2D9C6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
            >
              Windows ({openWindowList.length})
            </button>
            {openMenu === 'windows' ? (
              <div
                role="menu"
                aria-label="Open Windows Menu"
                onKeyDown={handleMenuArrowNavigation}
                className="absolute top-full left-0 z-[800] mt-1.5 w-60 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-1.5 shadow-[var(--shadow-hard-md)]"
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
                      <span className="ml-2 font-mono text-[11px] text-[var(--color-ink-secondary)]">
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
              ref={(el) => {
                menuTriggerRefs.current.wallpaper = el;
              }}
              type="button"
              aria-expanded={openMenu === 'wallpaper'}
              aria-haspopup="menu"
              onClick={() => setOpenMenu((cur) => (cur === 'wallpaper' ? null : 'wallpaper'))}
              className="whitespace-nowrap shrink-0 rounded-[5px] px-2 py-1 hover:bg-[#E2D9C6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
            >
              Switch Theme
            </button>
            {openMenu === 'wallpaper' ? (
              <div
                role="menu"
                aria-label="Wallpaper Theme Menu"
                onKeyDown={handleMenuArrowNavigation}
                className="absolute top-full left-0 z-[800] mt-1.5 w-60 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-1.5 shadow-[var(--shadow-hard-md)]"
              >
                {WALLPAPER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={wallpaperTheme === opt.id}
                    onClick={() => {
                      onSelectWallpaper(opt.id);
                      setOpenMenu(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-xs font-semibold ${
                      wallpaperTheme === opt.id
                        ? 'bg-[var(--color-teal-tint)] text-[var(--color-ink-primary)]'
                        : 'text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-beige)]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {wallpaperTheme === opt.id ? <span aria-hidden="true">✓</span> : null}
                  </button>
                ))}
                <div className="my-1 border-t border-[var(--color-border-subtle)]" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onOpenSettings();
                    setOpenMenu(null);
                  }}
                  className="block w-full rounded-[4px] px-2.5 py-1.5 text-left text-xs font-bold text-[var(--color-teal-primary)] hover:bg-[var(--color-surface-beige)]"
                >
                  Open Wallpaper Settings…
                </button>
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button
              ref={(el) => {
                menuTriggerRefs.current.help = el;
              }}
              type="button"
              aria-expanded={openMenu === 'help'}
              aria-haspopup="menu"
              onClick={() => setOpenMenu((cur) => (cur === 'help' ? null : 'help'))}
              className="whitespace-nowrap shrink-0 rounded-[5px] px-2 py-1 hover:bg-[#E2D9C6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
            >
              Help
            </button>
            {openMenu === 'help' ? (
              <div
                role="menu"
                aria-label="Workspace Help Menu"
                onKeyDown={handleMenuArrowNavigation}
                className="absolute top-full left-0 z-[800] mt-1.5 w-64 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-2 shadow-[var(--shadow-hard-md)]"
              >
                <p className="px-2 py-1 text-xs font-normal text-[var(--color-ink-secondary)]">
                  Click desktop folders or dock icons to open windows, drag titlebars, or use Ctrl/Cmd+K Search.
                </p>
                <div className="my-1 border-t border-[var(--color-border-subtle)]" />
                {onStartTour !== undefined ? (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      onStartTour();
                    }}
                    className="block w-full rounded-[4px] px-2 py-1.5 text-left text-xs font-bold text-[var(--color-teal-primary)] hover:bg-[var(--color-teal-tint)]"
                  >
                    Take Interactive Tour (9 Steps)
                  </button>
                ) : null}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    onReopenWelcome();
                  }}
                  className="block w-full rounded-[4px] px-2 py-1.5 text-left text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-teal-tint)]"
                >
                  Show Welcome Guide
                </button>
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

      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        <span className="hidden xl:inline-flex items-center gap-2 text-[var(--color-ink-primary)]" aria-hidden="true">
          <BatteryStatusIcon />
          <WifiStatusIcon />
        </span>

        {onOpenAssistant !== undefined ? (
          <button
            type="button"
            onClick={onOpenAssistant}
            aria-label="Open Portfolio Assistant"
            title="Ask Portfolio Knowledge Assistant"
            className="whitespace-nowrap inline-flex items-center gap-1 rounded-[5px] border border-[var(--color-border-strong)]/60 bg-[var(--color-teal-tint)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--color-ink-primary)] hover:bg-[var(--color-ochre-tint)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
          >
            <span>Ask AI OS</span>
          </button>
        ) : null}

        {onStartTour !== undefined ? (
          <button
            type="button"
            onClick={onStartTour}
            aria-label="Take Guided Portfolio Tour"
            title="Take 9-Step Interactive Tour"
            className="whitespace-nowrap inline-flex items-center rounded-[5px] border border-[var(--color-border-strong)]/40 bg-[var(--color-surface-paper)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-ochre-tint)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)] md:hidden"
          >
            Tour
          </button>
        ) : null}

        <button
          type="button"
          data-tour-id="top-search"
          onClick={onOpenQuickLauncher}
          aria-label="Search applications (Ctrl+K)"
          title="Quick Launcher (Ctrl/Cmd+K)"
          className="whitespace-nowrap inline-flex items-center gap-1 rounded-[5px] border border-[var(--color-border-strong)]/40 bg-[var(--color-surface-paper)] px-2 py-0.5 text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-teal-tint)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
        >
          <SearchGlyphIcon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Search</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open Wallpaper & Settings"
          title="Wallpapers & Display Settings"
          className="whitespace-nowrap rounded-[5px] border border-[var(--color-border-strong)]/40 bg-[var(--color-surface-paper)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-teal-tint)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
        >
          <span className="sm:hidden">Theme</span>
          <span className="hidden sm:inline">Settings</span>
        </button>

        <button
          type="button"
          onClick={onToggleReducedMotion}
          aria-pressed={reducedMotionOverride}
          className="hidden xl:inline-flex whitespace-nowrap rounded-[5px] border border-[var(--color-border-strong)]/40 bg-[var(--color-surface-paper)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-teal-tint)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
        >
          Motion: {reducedMotionOverride ? 'Reduced' : 'Auto'}
        </button>

        <button
          type="button"
          aria-pressed={isFullscreen}
          onClick={handleFullScreenToggle}
          className="hidden xl:inline-flex whitespace-nowrap rounded-[5px] border border-[var(--color-border-strong)]/40 bg-[var(--color-surface-paper)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-teal-tint)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
        >
          Full Screen
        </button>

        <span aria-label="System clock" className="font-mono text-xs tabular-nums">
          {clockLabel}
        </span>
      </div>
    </header>
  );
}
