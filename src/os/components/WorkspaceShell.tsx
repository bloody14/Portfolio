import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { useStore } from 'zustand';
import { APP_DESCRIPTORS, type AppComponent, type AppComponentMap } from '../registry.ts';
import { usePreferencesStore } from '../store/usePreferencesStore.ts';
import {
  WindowStoreContext,
  createWindowStore,
  type WindowInstance
} from '../store/useWindowStore.ts';
import { AppErrorBoundary } from './AppErrorBoundary.tsx';
import { DesktopWallpaper } from './DesktopWallpaper.tsx';
import { TopMenuBar } from './TopMenuBar.tsx';
import { DesktopIcons } from './DesktopIcons.tsx';
import { FloatingDock } from './FloatingDock.tsx';
import { WindowFrame } from './WindowFrame.tsx';
import { QuickLauncher } from './QuickLauncher.tsx';
import { ContactModal } from './ContactModal.tsx';
import { AppGlyphIcon, ContactMailIcon } from '../../components/icons/OsIcons.tsx';
import { resolveAppFromRoute } from '../../lib/urlSafety.ts';
import { PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';
import type { AppId } from '../../data/verified/types.ts';

export interface WorkspaceShellProps {
  readonly ssgRoute: string;
  readonly routeComponents: AppComponentMap;
  readonly loadAppComponent?: (appId: AppId) => Promise<AppComponent>;
  readonly onSelectApp?: (appId: AppId) => void;
}

export function WorkspaceShell({
  ssgRoute,
  routeComponents,
  loadAppComponent,
  onSelectApp
}: WorkspaceShellProps) {
  const initialAppId = resolveAppFromRoute(ssgRoute);
  const store = useMemo(() => createWindowStore(initialAppId), [initialAppId]);

  const windows = useStore(store, (s) => s.windows);
  const activeWindowId = useStore(store, (s) => s.activeWindowId);
  const workspace = useStore(store, (s) => s.workspace);
  const isContactOpen = useStore(store, (s) => s.isContactOpen);
  const isQuickLauncherOpen = useStore(store, (s) => s.isQuickLauncherOpen);

  const openAppInStore = useStore(store, (s) => s.openApp);
  const focusAppInStore = useStore(store, (s) => s.focusApp);
  const minimizeAppInStore = useStore(store, (s) => s.minimizeApp);
  const minimizeAllInStore = useStore(store, (s) => s.minimizeAll);
  const toggleMaximizeInStore = useStore(store, (s) => s.toggleMaximizeApp);
  const closeAppInStore = useStore(store, (s) => s.closeApp);
  const setWindowBoundsInStore = useStore(store, (s) => s.setWindowBounds);
  const setWorkspaceDimensions = useStore(store, (s) => s.setWorkspaceDimensions);
  const resetWorkspace = useStore(store, (s) => s.resetWorkspace);
  const openContactModal = useStore(store, (s) => s.openContactModal);
  const closeContactModal = useStore(store, (s) => s.closeContactModal);
  const openQuickLauncher = useStore(store, (s) => s.openQuickLauncher);
  const closeQuickLauncher = useStore(store, (s) => s.closeQuickLauncher);

  const reducedMotionOverride = usePreferencesStore((state) => state.reducedMotionOverride);
  const wallpaperTheme = usePreferencesStore((state) => state.wallpaperTheme);
  const toggleReducedMotion = usePreferencesStore((state) => state.toggleReducedMotion);
  const setWallpaperTheme = usePreferencesStore((state) => state.setWallpaperTheme);
  const hydratePreferences = usePreferencesStore((state) => state.hydratePreferences);

  const [clockLabel, setClockLabel] = useState<string>('--:--');
  const [announcement, setAnnouncement] = useState<string>('');
  const [loadedComponents, setLoadedComponents] = useState<AppComponentMap>(() => routeComponents);
  const loadedRef = useRef<AppComponentMap>(loadedComponents);
  const desktopCanvasRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    loadedRef.current = loadedComponents;
  }, [loadedComponents]);

  const ensureComponentLoaded = useCallback(
    async (appId: AppId) => {
      if (loadedRef.current[appId] !== undefined || loadAppComponent === undefined) {
        return;
      }
      try {
        const comp = await loadAppComponent(appId);
        setLoadedComponents((prev) => ({ ...prev, [appId]: comp }));
      } catch {
        // Error boundary handles fallback cleanly
      }
    },
    [loadAppComponent]
  );

  const handleOpenApp = useCallback(
    (appId: AppId) => {
      const descriptor = APP_DESCRIPTORS.find((item) => item.id === appId);
      openAppInStore(appId, descriptor?.windowTitle);
      void ensureComponentLoaded(appId);
      onSelectApp?.(appId);
      setAnnouncement(`${descriptor?.label ?? appId} window opened.`);

      if (typeof window !== 'undefined' && descriptor !== undefined) {
        if (window.location.pathname !== descriptor.routePath) {
          window.history.pushState({ appId }, '', descriptor.routePath);
        }
      }
    },
    [ensureComponentLoaded, onSelectApp, openAppInStore]
  );

  const handleDockClick = useCallback(
    (appId: AppId) => {
      const inst = store.getState().windows[appId];
      const currentActive = store.getState().activeWindowId;
      if (inst === undefined) {
        handleOpenApp(appId);
        return;
      }
      if (inst.isMinimized || currentActive !== appId) {
        focusAppInStore(appId);
        setAnnouncement(`${APP_DESCRIPTORS.find((item) => item.id === appId)?.label ?? appId} focused.`);
        return;
      }
      minimizeAppInStore(appId);
      setAnnouncement(`${APP_DESCRIPTORS.find((item) => item.id === appId)?.label ?? appId} minimized.`);
    },
    [focusAppInStore, handleOpenApp, minimizeAppInStore, store]
  );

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

  useEffect(() => {
    const el = desktopCanvasRef.current;
    if (el === null || typeof ResizeObserver === 'undefined') {
      return;
    }
    const syncSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setWorkspaceDimensions(Math.round(rect.width), Math.round(rect.height));
      }
    };
    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [setWorkspaceDimensions]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (store.getState().isQuickLauncherOpen) {
          closeQuickLauncher();
        } else {
          openQuickLauncher();
        }
      }
    };
    const handlePopState = () => {
      const resolved = resolveAppFromRoute(window.location.pathname);
      openAppInStore(resolved, APP_DESCRIPTORS.find((item) => item.id === resolved)?.windowTitle);
      void ensureComponentLoaded(resolved);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [closeQuickLauncher, ensureComponentLoaded, openAppInStore, openQuickLauncher, store]);

  const orderedWindows = Object.values(windows)
    .filter((win): win is WindowInstance => win !== undefined)
    .sort((a, b) => a.openedAt - b.openedAt);

  return (
    <WindowStoreContext.Provider value={store}>
      <MotionConfig reducedMotion={reducedMotionOverride ? 'always' : 'user'}>
        <LazyMotion features={domAnimation} strict>
          <div
            data-reduce-motion={reducedMotionOverride ? 'true' : 'false'}
            className="min-h-[100dvh] bg-[#1F2328] p-0 text-[var(--color-ink-primary)] xl:p-3"
          >
            <h1 className="sr-only">
              {PORTFOLIO_FOUNDATION.productName} — {PORTFOLIO_FOUNDATION.roleFocus}
            </h1>

            <div role="status" aria-live="polite" className="sr-only">
              {announcement}
            </div>

            <a
              href="#active-app-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[1000] focus:rounded-[var(--radius-control)] focus:border-2 focus:border-[var(--color-border-strong)] focus:bg-[var(--color-surface-paper)] focus:px-3 focus:py-1.5 focus:font-mono focus:text-xs focus:font-semibold"
            >
              Skip to workspace
            </a>

            <div className="relative flex min-h-[100dvh] flex-col overflow-hidden border-[var(--color-border-strong)] bg-[var(--color-canvas)] xl:h-[calc(100dvh-1.5rem)] xl:min-h-0 xl:rounded-[var(--radius-frame)] xl:border-2 xl:shadow-[var(--shadow-hard-frame)]">
              <DesktopWallpaper theme={wallpaperTheme} />

              <TopMenuBar
                clockLabel={clockLabel}
                reducedMotionOverride={reducedMotionOverride}
                wallpaperTheme={wallpaperTheme}
                windows={windows}
                activeWindowId={activeWindowId}
                onToggleReducedMotion={toggleReducedMotion}
                onSelectWallpaper={(theme) => {
                  setWallpaperTheme(theme);
                  setAnnouncement(`Wallpaper changed to ${theme}.`);
                }}
                onOpenApp={handleOpenApp}
                onFocusApp={focusAppInStore}
                onMinimizeAll={() => {
                  minimizeAllInStore();
                  setAnnouncement('All windows minimized.');
                }}
                onResetWorkspace={() => {
                  resetWorkspace();
                  setAnnouncement('Desktop layout reset.');
                }}
                onOpenQuickLauncher={openQuickLauncher}
                onOpenContact={openContactModal}
              />

              <div className="relative z-10 flex flex-1 overflow-hidden">
                <DesktopIcons
                  activeWindowId={activeWindowId}
                  onOpenApp={handleOpenApp}
                  onOpenQuickLauncher={openQuickLauncher}
                  onResetWorkspace={() => {
                    resetWorkspace();
                    setAnnouncement('Desktop layout reset.');
                  }}
                />

                <main
                  ref={desktopCanvasRef}
                  id="active-app-content"
                  aria-label="Desktop Workspace"
                  className="relative flex-1 overflow-hidden"
                >
                  {activeWindowId === null ? (
                    <section
                      aria-label="Mobile Application Grid"
                      className="os-scrollbar h-full overflow-y-auto p-4 pb-24 md:hidden"
                    >
                      <p className="mb-3 inline-block rounded-[4px] border border-[#2B2723]/30 bg-[#FAF6ED]/90 px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-wide text-[var(--color-teal-primary)]">
                        {PORTFOLIO_FOUNDATION.tagline}
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        {APP_DESCRIPTORS.slice(0, 4).map((app) => (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => handleOpenApp(app.id)}
                            className="flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-[var(--radius-window)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)]/95 p-3 shadow-[var(--shadow-hard-sm)] active:translate-y-0.5"
                          >
                            <AppGlyphIcon appId={app.id} className="h-9 w-9" />
                            <span className="font-sans text-xs font-bold text-[var(--color-ink-primary)]">
                              {app.label}
                            </span>
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={openContactModal}
                          className="flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-[var(--radius-window)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/95 p-3 shadow-[var(--shadow-hard-sm)]"
                        >
                          <ContactMailIcon className="h-9 w-9" />
                          <span className="font-sans text-xs font-bold text-[var(--color-ink-primary)]">
                            Contact
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={openQuickLauncher}
                          className="flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-[var(--radius-window)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/95 p-3 shadow-[var(--shadow-hard-sm)]"
                        >
                          <span className="font-sans text-xs font-bold text-[var(--color-ink-primary)]">
                            All Studios
                          </span>
                          <span className="font-mono text-[11px] text-[var(--color-ink-secondary)]">
                            Search / Open
                          </span>
                        </button>
                      </div>
                    </section>
                  ) : null}

                  {orderedWindows.map((win) => {
                    const descriptor = APP_DESCRIPTORS.find((item) => item.id === win.id);
                    const Comp = loadedComponents[win.id];
                    const isFocused = activeWindowId === win.id;
                    return (
                      <WindowFrame
                        key={win.id}
                        instance={win}
                        descriptor={descriptor}
                        isActive={isFocused}
                        workspaceWidth={workspace.width}
                        workspaceHeight={workspace.height}
                        onFocus={() => focusAppInStore(win.id)}
                        onMinimize={() => {
                          minimizeAppInStore(win.id);
                          setAnnouncement(`${descriptor?.label ?? win.id} minimized.`);
                        }}
                        onToggleMaximize={() => toggleMaximizeInStore(win.id)}
                        onClose={() => {
                          closeAppInStore(win.id);
                          setAnnouncement(`${descriptor?.label ?? win.id} closed.`);
                        }}
                        onUpdateBounds={(bounds) => setWindowBoundsInStore(win.id, bounds)}
                      >
                        <AppErrorBoundary appTitle={descriptor?.label ?? 'Application'}>
                          {Comp !== undefined ? (
                            <Comp onOpenApp={handleOpenApp} onOpenContact={openContactModal} />
                          ) : (
                            <p className="p-4 font-mono text-xs text-[var(--color-ink-secondary)]">
                              Loading {descriptor?.label ?? win.id}...
                            </p>
                          )}
                        </AppErrorBoundary>
                      </WindowFrame>
                    );
                  })}
                </main>
              </div>

              <FloatingDock
                windows={windows}
                activeWindowId={activeWindowId}
                onDockAppClick={handleDockClick}
                onOpenContact={openContactModal}
                onOpenQuickLauncher={openQuickLauncher}
                onResetWorkspace={() => {
                  resetWorkspace();
                  setAnnouncement('Desktop layout reset.');
                }}
                onShowMobileLauncher={() => minimizeAllInStore()}
              />
            </div>

            <QuickLauncher
              isOpen={isQuickLauncherOpen}
              onClose={closeQuickLauncher}
              onSelectApp={handleOpenApp}
            />

            <ContactModal isOpen={isContactOpen} onClose={closeContactModal} />
          </div>
        </LazyMotion>
      </MotionConfig>
    </WindowStoreContext.Provider>
  );
}
