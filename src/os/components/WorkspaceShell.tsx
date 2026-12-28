import { useEffect, useState } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import { APP_DESCRIPTORS, type AppComponentMap } from '../registry.ts';
import { usePreferencesStore } from '../store/usePreferencesStore.ts';
import { AppErrorBoundary } from './AppErrorBoundary.tsx';
import { IntegrityBadge } from '../../components/ui/IntegrityBadge.tsx';
import { resolveAppFromRoute } from '../../lib/urlSafety.ts';
import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';
import type { AppId } from '../../data/verified/types.ts';

export interface WorkspaceShellProps {
  readonly ssgRoute: string;
  readonly routeComponents: AppComponentMap;
  readonly onSelectApp?: (appId: AppId) => void;
}

export function WorkspaceShell({ ssgRoute, routeComponents, onSelectApp }: WorkspaceShellProps) {
  const initialAppId = resolveAppFromRoute(ssgRoute);
  const [activeAppId, setActiveAppId] = useState<AppId>(initialAppId);
  const [clockLabel, setClockLabel] = useState<string>('--:--');
  const reducedMotionOverride = usePreferencesStore((state) => state.reducedMotionOverride);
  const toggleReducedMotion = usePreferencesStore((state) => state.toggleReducedMotion);
  const hydratePreferences = usePreferencesStore((state) => state.hydratePreferences);

  useEffect(() => {
    hydratePreferences();
    const updateClock = () => {
      const now = new Date();
      setClockLabel(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }));
    };
    updateClock();
    const intervalId = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(intervalId);
  }, [hydratePreferences]);

  const activeDescriptor = APP_DESCRIPTORS.find((item) => item.id === activeAppId) ?? APP_DESCRIPTORS[0];
  const ActiveComponent = routeComponents[activeAppId] ?? routeComponents.about;

  const handleOpen = (id: AppId) => {
    setActiveAppId(id);
    onSelectApp?.(id);
  };

  return (
    <MotionConfig reducedMotion={reducedMotionOverride ? 'always' : 'user'}>
      <LazyMotion features={domAnimation} strict>
        <div
          data-reduce-motion={reducedMotionOverride ? 'true' : 'false'}
          className="min-h-[100dvh] bg-[var(--color-canvas)] p-0 text-[var(--color-ink-primary)] xl:p-4"
        >
          <a
            href="#active-app-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[1000] focus:rounded-[var(--radius-control)] focus:border-2 focus:border-[var(--color-border-strong)] focus:bg-[var(--color-surface-paper)] focus:px-3 focus:py-1.5 focus:font-mono focus:text-xs focus:font-semibold"
          >
            Skip to active application
          </a>

          <div className="relative flex min-h-[100dvh] flex-col overflow-hidden border-[var(--color-border-strong)] bg-[var(--color-canvas)] xl:min-h-[calc(100dvh-2rem)] xl:rounded-[var(--radius-frame)] xl:border-2 xl:shadow-[var(--shadow-hard-frame)]">
            <header
              aria-label="OS Menu Bar"
              className="z-[600] flex h-[var(--bar-height)] items-center justify-between border-b-2 border-[var(--color-border-strong)] bg-[var(--color-teal-bar)] px-3 font-mono text-xs font-semibold text-[var(--color-ink-primary)]"
            >
              <div className="flex items-center gap-3">
                <span>{PORTFOLIO_FOUNDATION.productName}</span>
                <span className="hidden text-[var(--color-ink-primary)] sm:inline">
                  | {PORTFOLIO_FOUNDATION.tagline}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleReducedMotion}
                  className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-2 py-0.5 text-xs font-semibold text-[var(--color-ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ink-primary)]"
                >
                  Motion: {reducedMotionOverride ? 'Reduced' : 'Auto'}
                </button>
                <span aria-label="System clock">{clockLabel}</span>
              </div>
            </header>

            <div className="relative flex flex-1 flex-col lg:flex-row">
              <main id="active-app-content" aria-label="Developer Workspace" className="relative flex-1 p-3 pb-24 sm:p-5 sm:pb-24">
                <m.section
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  aria-labelledby="active-window-title"
                  className="mx-auto max-w-4xl overflow-hidden rounded-[var(--radius-window)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] shadow-[var(--shadow-hard-md)]"
                >
                  <div className="flex h-[var(--titlebar-height)] items-center justify-between border-b-2 border-[var(--color-border-strong)] bg-[var(--color-teal-bar)] px-3">
                    <h1 id="active-window-title" className="truncate font-mono text-sm font-semibold text-[var(--color-ink-primary)]">
                      {activeDescriptor?.windowTitle ?? PORTFOLIO_FOUNDATION.productName}
                    </h1>
                    {activeDescriptor?.integrityTier ? <IntegrityBadge tier={activeDescriptor.integrityTier} /> : null}
                  </div>
                  <div className="os-scrollbar max-h-[70dvh] overflow-y-auto p-4 sm:p-6">
                    <AppErrorBoundary appTitle={activeDescriptor?.label ?? 'Workspace'}>
                      {ActiveComponent !== undefined ? <ActiveComponent /> : null}
                    </AppErrorBoundary>
                  </div>
                </m.section>
              </main>

              <nav aria-label="Desktop Shortcuts" className="hidden lg:flex lg:w-28 lg:flex-col lg:items-center lg:gap-4 lg:p-4">
                {APP_DESCRIPTORS.slice(0, 4).map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => handleOpen(app.id)}
                    className="flex w-[84px] flex-col items-center gap-1.5 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-2 text-center shadow-[var(--shadow-hard-sm)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)]"
                  >
                    <span aria-hidden="true" className="h-6 w-8 rounded-[4px] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)]" />
                    <span className="font-mono text-xs font-semibold text-[var(--color-ink-primary)]">{app.label}</span>
                  </button>
                ))}
              </nav>
            </div>

            <nav
              aria-label="Application Dock"
              className="fixed bottom-3 left-1/2 z-[700] flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-4 py-1.5 shadow-[var(--shadow-hard-md)]"
            >
              {APP_DESCRIPTORS.slice(0, 4).map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => handleOpen(app.id)}
                  className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-ink-primary)]"
                >
                  {app.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}
