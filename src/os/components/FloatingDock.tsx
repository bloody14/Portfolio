import { APP_DESCRIPTORS } from '../registry.ts';
import type { WindowInstance } from '../store/useWindowStore.ts';
import type { AppId } from '../../data/verified/types.ts';
import { AppGlyphIcon, AppsGridIcon, ContactMailIcon, TrashBinIcon } from '../../components/icons/OsIcons.tsx';

export interface FloatingDockProps {
  readonly windows: Partial<Record<AppId, WindowInstance>>;
  readonly activeWindowId: AppId | null;
  readonly onDockAppClick: (id: AppId) => void;
  readonly onOpenContact: () => void;
  readonly onOpenQuickLauncher: () => void;
  readonly onOpenSettings: () => void;
  readonly onResetWorkspace: () => void;
  readonly onShowMobileLauncher: () => void;
}

const DOCK_APP_IDS: readonly AppId[] = [
  'about',
  'projects',
  'terminal',
  'resume',
  'backend-studio',
  'rag-lab',
  'personal'
];

export function FloatingDock({
  windows,
  activeWindowId,
  onDockAppClick,
  onOpenContact,
  onOpenQuickLauncher,
  onOpenSettings,
  onResetWorkspace,
  onShowMobileLauncher
}: FloatingDockProps) {
  const dockApps = DOCK_APP_IDS.map((id) => APP_DESCRIPTORS.find((item) => item.id === id)).filter(
    (item): item is NonNullable<typeof item> => item !== undefined
  );

  return (
    <>
      <nav
        aria-label="Application Dock"
        data-tour-id="floating-dock"
        className="md:absolute md:bottom-3 md:left-1/2 z-[700] hidden -translate-x-1/2 items-center gap-1.5 rounded-2xl border-[1.5px] border-[var(--color-border-strong)]/75 bg-[#EFE8D8]/92 px-3 py-1.5 shadow-[0_10px_28px_rgba(20,28,36,0.28)] backdrop-blur-md md:flex"
      >
        {dockApps.map((app) => {
          const instance = windows[app.id];
          const isOpen = instance !== undefined;
          const isFocused = activeWindowId === app.id && instance?.isMinimized === false;

          return (
            <button
              key={app.id}
              type="button"
              onClick={() => onDockAppClick(app.id)}
              aria-label={`${app.label}${isOpen ? (instance.isMinimized ? ' (minimized)' : ' (open)') : ''}`}
              title={`${app.label} — ${app.shortDescription}`}
              className={`group relative flex h-11 w-11 flex-col items-center justify-center rounded-[10px] border transition-transform motion-safe:hover:-translate-y-1 motion-safe:active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)] ${
                isFocused
                  ? 'border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] shadow-[var(--shadow-hard-sm)]'
                  : 'border-transparent hover:border-[var(--color-border-strong)]/60 hover:bg-[var(--color-surface-paper)]/75'
              }`}
            >
              <AppGlyphIcon appId={app.id} className="h-7 w-7" />
              <span
                aria-hidden="true"
                className={`mt-0.5 h-1 rounded-full transition-all ${
                  isFocused
                    ? 'w-3 bg-[var(--color-border-strong)]'
                    : isOpen
                      ? 'w-1.5 bg-[var(--color-teal-primary)]'
                      : 'w-1.5 bg-transparent'
                }`}
              />
              <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-sans text-[11px] font-bold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)] group-hover:block group-focus-visible:block">
                {app.label}
              </span>
            </button>
          );
        })}

        <span aria-hidden="true" className="mx-1 h-8 w-[1.5px] bg-[var(--color-border-strong)]/55" />

        <button
          type="button"
          onClick={onOpenQuickLauncher}
          aria-label="Open All Apps & Studios"
          title="All Apps & Labs (Ctrl/Cmd+K)"
          className="group relative flex h-11 w-11 items-center justify-center rounded-[10px] border border-transparent transition-transform motion-safe:hover:-translate-y-1 hover:border-[var(--color-border-strong)]/60 hover:bg-[var(--color-surface-paper)]/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)]"
        >
          <AppsGridIcon className="h-7 w-7" />
          <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-sans text-[11px] font-bold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)] group-hover:block group-focus-visible:block">
            All Apps
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenContact}
          aria-label="Open Contact Modal"
          title="Contact & Verified Links"
          className="group relative flex h-11 w-11 items-center justify-center rounded-[10px] border border-transparent transition-transform motion-safe:hover:-translate-y-1 hover:border-[var(--color-border-strong)]/60 hover:bg-[var(--color-surface-paper)]/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)]"
        >
          <ContactMailIcon className="h-7 w-7" />
          <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-sans text-[11px] font-bold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)] group-hover:block group-focus-visible:block">
            Contact
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open Wallpaper & Display Settings"
          title="Wallpapers & Settings"
          className="group relative flex h-11 w-11 items-center justify-center rounded-[10px] border border-transparent font-mono text-base font-bold text-[var(--color-ink-primary)] transition-transform motion-safe:hover:-translate-y-1 hover:border-[var(--color-border-strong)]/60 hover:bg-[var(--color-surface-paper)]/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)]"
        >
          <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className="h-7 w-7">
            <rect x="3" y="3" width="22" height="22" rx="5" fill="#E3DAC8" stroke="#2B2723" strokeWidth="1.8" />
            <circle cx="14" cy="14" r="4" fill="#FAF6ED" stroke="#2B2723" strokeWidth="1.8" />
            <path
              d="M14 6.5V8.5M14 19.5V21.5M6.5 14H8.5M19.5 14H21.5M8.7 8.7L10.1 10.1M17.9 17.9L19.3 19.3M19.3 8.7L17.9 10.1M10.1 17.9L8.7 19.3"
              stroke="#2B2723"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-sans text-[11px] font-bold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)] group-hover:block group-focus-visible:block">
            Settings
          </span>
        </button>

        <button
          type="button"
          onClick={onResetWorkspace}
          aria-label="Reset Desktop Windows"
          title="Reset Desktop Layout"
          className="group relative flex h-11 w-11 items-center justify-center rounded-[10px] border border-transparent transition-transform motion-safe:hover:-translate-y-1 hover:border-[var(--color-border-strong)]/60 hover:bg-[var(--color-surface-paper)]/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)]"
        >
          <TrashBinIcon className="h-6 w-6" />
          <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-sans text-[11px] font-bold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)] group-hover:block group-focus-visible:block">
            Reset OS
          </span>
        </button>
      </nav>

      <nav
        aria-label="Mobile Quick Dock"
        data-tour-id="mobile-quick-dock"
        className="fixed inset-x-0 bottom-0 z-[700] grid h-15 grid-cols-4 border-t-2 border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] md:hidden"
      >
        <button
          type="button"
          onClick={onShowMobileLauncher}
          aria-current={activeWindowId === null ? 'page' : undefined}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 font-mono text-[11px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--color-teal-primary)] ${
            activeWindowId === null
              ? 'bg-[var(--color-teal-tint)] text-[var(--color-ink-primary)]'
              : 'text-[var(--color-ink-primary)]'
          }`}
        >
          <AppsGridIcon className="h-5 w-5" />
          <span>Home</span>
        </button>
        {(['about', 'projects', 'personal'] as const).map((id) => {
          const item = APP_DESCRIPTORS.find((app) => app.id === id);
          const isCurrent = activeWindowId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onDockAppClick(id)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 font-mono text-[11px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--color-teal-primary)] ${
                isCurrent
                  ? 'bg-[var(--color-surface-paper)] text-[var(--color-ink-primary)]'
                  : 'text-[var(--color-ink-primary)]'
              }`}
            >
              <AppGlyphIcon appId={id} className="h-5 w-5" />
              <span className="max-w-full truncate px-1">{id === 'personal' ? 'Personal' : (item?.label ?? id)}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
