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
  readonly onResetWorkspace: () => void;
  readonly onShowMobileLauncher: () => void;
}

const DOCK_APP_IDS: readonly AppId[] = [
  'about',
  'projects',
  'terminal',
  'resume',
  'backend-studio',
  'rag-lab'
];

export function FloatingDock({
  windows,
  activeWindowId,
  onDockAppClick,
  onOpenContact,
  onOpenQuickLauncher,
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
        className="md:absolute md:bottom-3 md:left-1/2 z-[700] hidden -translate-x-1/2 items-center gap-2 rounded-2xl border-[1.5px] border-[var(--color-border-strong)]/75 bg-[#EFE8D8]/90 px-3.5 py-2 shadow-[0_10px_28px_rgba(20,28,36,0.28)] backdrop-blur-md md:flex"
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
              title={app.label}
              className={`group relative flex h-12 w-12 flex-col items-center justify-center rounded-[10px] border transition-transform hover:-translate-y-1 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)] ${
                isFocused
                  ? 'border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] shadow-[var(--shadow-hard-sm)]'
                  : 'border-transparent hover:border-[var(--color-border-strong)]/60 hover:bg-[var(--color-surface-paper)]/75'
              }`}
            >
              <AppGlyphIcon appId={app.id} className="h-8 w-8" />
              <span
                aria-hidden="true"
                className={`mt-0.5 h-1 rounded-full transition-all ${
                  isFocused
                    ? 'w-3.5 bg-[var(--color-border-strong)]'
                    : isOpen
                      ? 'w-1.5 bg-[var(--color-teal-primary)]'
                      : 'w-1.5 bg-transparent'
                }`}
              />
            </button>
          );
        })}

        <span aria-hidden="true" className="mx-1 h-8 w-[1.5px] bg-[var(--color-border-strong)]/55" />

        <button
          type="button"
          onClick={onOpenQuickLauncher}
          aria-label="Open All Apps & Studios"
          title="All Apps & Labs (Ctrl/Cmd+K)"
          className="flex h-12 w-12 items-center justify-center rounded-[10px] border border-transparent transition-transform hover:-translate-y-1 hover:border-[var(--color-border-strong)]/60 hover:bg-[var(--color-surface-paper)]/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)]"
        >
          <AppsGridIcon className="h-8 w-8" />
        </button>

        <button
          type="button"
          onClick={onOpenContact}
          aria-label="Open Contact Modal"
          title="Contact & Links"
          className="flex h-12 w-12 items-center justify-center rounded-[10px] border border-transparent transition-transform hover:-translate-y-1 hover:border-[var(--color-border-strong)]/60 hover:bg-[var(--color-surface-paper)]/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)]"
        >
          <ContactMailIcon className="h-8 w-8" />
        </button>

        <button
          type="button"
          onClick={onResetWorkspace}
          aria-label="Reset Desktop Windows"
          title="Reset Desktop Windows"
          className="flex h-12 w-12 items-center justify-center rounded-[10px] border border-transparent transition-transform hover:-translate-y-1 hover:border-[var(--color-border-strong)]/60 hover:bg-[var(--color-surface-paper)]/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)]"
        >
          <TrashBinIcon className="h-7 w-7" />
        </button>
      </nav>

      <nav
        aria-label="Mobile Quick Dock"
        className="fixed inset-x-0 bottom-0 z-[700] grid h-15 grid-cols-4 border-t-2 border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] md:hidden"
      >
        <button
          type="button"
          onClick={onShowMobileLauncher}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 font-mono text-xs font-semibold ${
            activeWindowId === null
              ? 'bg-[var(--color-teal-tint)] text-[var(--color-ink-primary)]'
              : 'text-[var(--color-ink-primary)]'
          }`}
        >
          <AppsGridIcon className="h-5 w-5" />
          <span>Apps</span>
        </button>
        {(['about', 'projects', 'terminal'] as const).map((id) => {
          const item = APP_DESCRIPTORS.find((app) => app.id === id);
          const isCurrent = activeWindowId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onDockAppClick(id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 font-mono text-xs font-semibold ${
                isCurrent
                  ? 'bg-[var(--color-surface-paper)] text-[var(--color-ink-primary)]'
                  : 'text-[var(--color-ink-primary)]'
              }`}
            >
              <AppGlyphIcon appId={id} className="h-5 w-5" />
              <span>{item?.label ?? id}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
