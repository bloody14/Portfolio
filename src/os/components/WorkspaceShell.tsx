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
import { SettingsModal } from './SettingsModal.tsx';
import { OnboardingTourOverlay, type OnboardingPhase } from './OnboardingTourOverlay.tsx';
import { PortfolioAssistantDrawer } from './PortfolioAssistantDrawer.tsx';
import { AppGlyphIcon, AssistantBotIcon, ContactMailIcon } from '../../components/icons/OsIcons.tsx';
import { OwnerPortraitFrame } from '../../components/ui/OwnerPortraitFrame.tsx';
import { normalizePathname, resolveAppFromRoute, withAppBasePath } from '../../lib/urlSafety.ts';
import { OWNER_IDENTITY, PORTFOLIO_FOUNDATION } from '../../data/verified/shell.ts';
import { OWNER_PROFILE_CONFIG } from '../../data/verified/profile.ts';
import type { TourStepDescriptor } from '../../data/verified/tourSteps.ts';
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
  const isSettingsOpen = useStore(store, (s) => s.isSettingsOpen);
  const isAssistantOpen = useStore(store, (s) => s.isAssistantOpen);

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
  const openSettingsModal = useStore(store, (s) => s.openSettingsModal);
  const closeSettingsModal = useStore(store, (s) => s.closeSettingsModal);
  const openAssistantModal = useStore(store, (s) => s.openAssistantModal);
  const closeAssistantModal = useStore(store, (s) => s.closeAssistantModal);

  const reducedMotionOverride = usePreferencesStore((state) => state.reducedMotionOverride);
  const wallpaperTheme = usePreferencesStore((state) => state.wallpaperTheme);
  const welcomeDismissed = usePreferencesStore((state) => state.welcomeDismissed);
  const hydratedFromStorage = usePreferencesStore((state) => state.hydratedFromStorage);
  const toggleReducedMotion = usePreferencesStore((state) => state.toggleReducedMotion);
  const setWallpaperTheme = usePreferencesStore((state) => state.setWallpaperTheme);
  const resetWallpaperTheme = usePreferencesStore((state) => state.resetWallpaperTheme);
  const dismissWelcome = usePreferencesStore((state) => state.dismissWelcome);
  const reopenWelcome = usePreferencesStore((state) => state.reopenWelcome);
  const hydratePreferences = usePreferencesStore((state) => state.hydratePreferences);

  const [clockLabel, setClockLabel] = useState<string>('--:--');
  const [announcement, setAnnouncement] = useState<string>('');
  const [tourOverridePhase, setTourOverridePhase] = useState<'welcome' | 'touring' | null>(null);
  const [tourStepIndex, setTourStepIndex] = useState<number>(0);
  const [loadedComponents, setLoadedComponents] = useState<AppComponentMap>(() => routeComponents);
  const loadedRef = useRef<AppComponentMap>(loadedComponents);
  const desktopCanvasRef = useRef<HTMLDivElement | null>(null);
  const mobileBootHandledRef = useRef<boolean>(false);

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

  const syncHistoryRoute = useCallback((routePath: string, replace = false) => {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      const targetUrl = withAppBasePath(routePath);
      if (window.location.pathname !== targetUrl) {
        if (replace) {
          window.history.replaceState(null, '', targetUrl);
        } else {
          window.history.pushState(null, '', targetUrl);
        }
      }
    } catch {
      // Guard against browser History API throttling
    }
  }, []);

  const handleOpenApp = useCallback(
    (appId: AppId) => {
      const descriptor = APP_DESCRIPTORS.find((item) => item.id === appId);
      openAppInStore(appId, descriptor?.windowTitle);
      void ensureComponentLoaded(appId);
      onSelectApp?.(appId);
      setAnnouncement(`${descriptor?.label ?? appId} window opened.`);

      if (descriptor !== undefined) {
        syncHistoryRoute(descriptor.routePath);
      }
      if (typeof window !== 'undefined') {
        window.setTimeout(() => {
          document.querySelector<HTMLElement>(`[data-window-id="${appId}"] [role="region"]`)?.focus();
        }, 25);
      }
    },
    [ensureComponentLoaded, onSelectApp, openAppInStore, syncHistoryRoute]
  );

  const handleFocusApp = useCallback(
    (appId: AppId) => {
      const descriptor = APP_DESCRIPTORS.find((item) => item.id === appId);
      focusAppInStore(appId);
      if (descriptor !== undefined) {
        syncHistoryRoute(descriptor.routePath, true);
      }
      if (typeof window !== 'undefined') {
        window.setTimeout(() => {
          document.querySelector<HTMLElement>(`[data-window-id="${appId}"] [role="region"]`)?.focus();
        }, 25);
      }
    },
    [focusAppInStore, syncHistoryRoute]
  );

  const handleMobileHome = useCallback(() => {
    minimizeAllInStore();
    syncHistoryRoute('/', false);
    setAnnouncement('Returned to Mobile Home screen.');
  }, [minimizeAllInStore, syncHistoryRoute]);

  const handleResetAllWindows = useCallback(() => {
    resetWorkspace();
    syncHistoryRoute('/', true);
    setAnnouncement('Desktop layout reset.');
  }, [resetWorkspace, syncHistoryRoute]);

  const handleDockClick = useCallback(
    (appId: AppId) => {
      const inst = store.getState().windows[appId];
      const currentActive = store.getState().activeWindowId;
      if (inst === undefined) {
        handleOpenApp(appId);
        return;
      }
      if (inst.isMinimized || currentActive !== appId) {
        handleFocusApp(appId);
        setAnnouncement(`${APP_DESCRIPTORS.find((item) => item.id === appId)?.label ?? appId} focused.`);
        return;
      }
      minimizeAppInStore(appId);
      setAnnouncement(`${APP_DESCRIPTORS.find((item) => item.id === appId)?.label ?? appId} minimized.`);
    },
    [handleFocusApp, handleOpenApp, minimizeAppInStore, store]
  );

  useEffect(() => {
    hydratePreferences();
    if (!mobileBootHandledRef.current) {
      mobileBootHandledRef.current = true;
      if (typeof window !== 'undefined') {
        const currentPath = normalizePathname(window.location.pathname);
        const ssgPath = normalizePathname(ssgRoute);
        const targetApp = resolveAppFromRoute(currentPath);
        if (currentPath !== ssgPath && currentPath !== '/404' && targetApp !== initialAppId) {
          const desc = APP_DESCRIPTORS.find((item) => item.id === targetApp);
          void Promise.resolve().then(async () => {
            await ensureComponentLoaded(targetApp);
            openAppInStore(targetApp, desc?.windowTitle);
          });
        } else if (window.innerWidth < 768 && currentPath === '/' && targetApp === 'about') {
          minimizeAllInStore();
        }
      }
    }
    const updateClock = () => {
      const now = new Date();
      setClockLabel(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }));
    };
    updateClock();
    const intervalId = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(intervalId);
  }, [ensureComponentLoaded, hydratePreferences, initialAppId, minimizeAllInStore, openAppInStore, ssgRoute]);

  useEffect(() => {
    const el = desktopCanvasRef.current;
    if (el === null || typeof ResizeObserver === 'undefined') {
      return;
    }
    const syncSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const vw = typeof window !== 'undefined' ? window.innerWidth : Math.round(rect.width);
        setWorkspaceDimensions(Math.round(rect.width), Math.round(rect.height), vw);
      }
    };
    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(el);
    window.addEventListener('resize', syncSize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncSize);
    };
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
      closeContactModal();
      closeQuickLauncher();
      closeSettingsModal();
      closeAssistantModal();
      const normalized = normalizePathname(window.location.pathname);
      if (window.innerWidth < 768 && normalized === '/') {
        minimizeAllInStore();
        setAnnouncement('Returned to Mobile Home screen.');
        return;
      }
      const resolved = resolveAppFromRoute(normalized);
      const desc = APP_DESCRIPTORS.find((item) => item.id === resolved);
      openAppInStore(resolved, desc?.windowTitle);
      void ensureComponentLoaded(resolved);
      setAnnouncement(`${desc?.label ?? resolved} opened via navigation.`);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [
    closeAssistantModal,
    closeContactModal,
    closeQuickLauncher,
    closeSettingsModal,
    ensureComponentLoaded,
    minimizeAllInStore,
    openAppInStore,
    openQuickLauncher,
    store
  ]);

  const orderedWindows = Object.values(windows)
    .filter((win): win is WindowInstance => win !== undefined)
    .sort((a, b) => a.openedAt - b.openedAt);

  const onboardingPhase: OnboardingPhase =
    tourOverridePhase ?? (hydratedFromStorage && !welcomeDismissed ? 'welcome' : 'idle');

  const handleStartTour = useCallback(() => {
    setTourStepIndex(0);
    setTourOverridePhase('touring');
    setAnnouncement('Interactive 9-step portfolio tour started.');
  }, []);

  const handleStartExploring = useCallback(() => {
    setTourOverridePhase(null);
    dismissWelcome();
    setAnnouncement('Welcome card dismissed. Explore the desktop workspace.');
  }, [dismissWelcome]);

  const handleSkipOrFinishTour = useCallback(() => {
    setTourOverridePhase(null);
    dismissWelcome();
    setAnnouncement('Interactive portfolio tour completed.');
  }, [dismissWelcome]);

  const handleReopenWelcome = useCallback(() => {
    reopenWelcome();
    setTourOverridePhase('welcome');
  }, [reopenWelcome]);

  const handleNavigateForTourStep = useCallback(
    (step: TourStepDescriptor) => {
      if (step.appToOpen !== undefined) {
        handleOpenApp(step.appToOpen);
      } else if (step.requireMobileHome && typeof window !== 'undefined' && window.innerWidth < 768) {
        minimizeAllInStore();
      }
      setAnnouncement(`Tour step ${step.stepNumber} of 9: ${step.title}`);
    },
    [handleOpenApp, minimizeAllInStore]
  );

  const handleResetOnboarding = useCallback(() => {
    reopenWelcome();
    setTourStepIndex(0);
    setTourOverridePhase('touring');
    setAnnouncement('Interactive portfolio tour restarted.');
  }, [reopenWelcome]);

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
                onOpenSettings={openSettingsModal}
                onOpenApp={handleOpenApp}
                onFocusApp={handleFocusApp}
                onMinimizeAll={() => {
                  minimizeAllInStore();
                  if (typeof window !== 'undefined' && window.innerWidth < 768) {
                    syncHistoryRoute('/', true);
                  }
                  setAnnouncement('All windows minimized.');
                }}
                onResetWorkspace={handleResetAllWindows}
                onReopenWelcome={handleReopenWelcome}
                onStartTour={handleStartTour}
                onOpenQuickLauncher={openQuickLauncher}
                onOpenAssistant={openAssistantModal}
                onOpenContact={openContactModal}
              />

              <div className="relative z-10 flex flex-1 overflow-hidden">
                <DesktopIcons
                  activeWindowId={activeWindowId}
                  onOpenApp={handleOpenApp}
                  onOpenQuickLauncher={openQuickLauncher}
                  onResetWorkspace={handleResetAllWindows}
                />

                <main
                  ref={desktopCanvasRef}
                  id="active-app-content"
                  data-tour-id="desktop-workspace"
                  aria-label="Desktop Workspace"
                  className="relative min-w-0 flex-1 overflow-hidden"
                >
                  {activeWindowId === null ? (
                    <section
                      aria-label="Mobile Home Screen"
                      className="os-scrollbar h-full overflow-y-auto p-3.5 pb-24 md:hidden"
                    >
                      <div className="space-y-3.5">
                        <div
                          data-tour-id="mobile-home-hero"
                          className="rounded-[var(--radius-window)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)]/96 p-3.5 shadow-[var(--shadow-hard-sm)]"
                        >
                          <div className="flex items-center gap-3">
                            <div className="shrink-0 rounded-[8px] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-1">
                              <OwnerPortraitFrame
                                src={OWNER_PROFILE_CONFIG.portraitSrc}
                                alt={OWNER_PROFILE_CONFIG.portraitAlt}
                                sizeClass="h-16 w-16"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="inline-block rounded-full border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--color-ink-primary)]">
                                AI &amp; Backend Engineer
                              </span>
                              <h2 className="mt-1 truncate text-base font-bold text-[var(--color-ink-primary)]">
                                {OWNER_IDENTITY.name}
                              </h2>
                              <p className="text-xs leading-snug text-[var(--color-ink-secondary)]">
                                {OWNER_PROFILE_CONFIG.friendlyIntro}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenApp('projects')}
                            className="flex-1 min-w-[140px] rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-3 py-2 text-left font-sans text-xs font-bold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)]"
                          >
                            Featured: Projects →
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenApp('rag-lab')}
                            className="flex-1 min-w-[140px] rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3 py-2 text-left font-sans text-xs font-bold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)]"
                          >
                            AI Studios →
                          </button>
                        </div>

                        <div data-tour-id="mobile-apps-grid" className="grid grid-cols-3 gap-2.5">
                          {APP_DESCRIPTORS.map((app) => (
                            <button
                              key={app.id}
                              type="button"
                              onClick={() => handleOpenApp(app.id)}
                              className="flex min-h-[82px] flex-col items-center justify-center gap-1.5 rounded-[var(--radius-window)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)]/96 p-2 text-center shadow-[var(--shadow-hard-sm)] active:translate-y-0.5"
                            >
                              <AppGlyphIcon appId={app.id} className="h-8 w-8" />
                              <span className="max-w-full truncate font-sans text-[10px] font-bold leading-tight text-[var(--color-ink-primary)] sm:text-[11px]">
                                {app.label}
                              </span>
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={openAssistantModal}
                            className="flex min-h-[82px] flex-col items-center justify-center gap-1.5 rounded-[var(--radius-window)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]/90 p-2 text-center shadow-[var(--shadow-hard-sm)]"
                          >
                            <AssistantBotIcon className="h-8 w-8" />
                            <span className="font-sans text-[11px] font-bold text-[var(--color-ink-primary)]">
                              Ask AI OS
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={openContactModal}
                            className="flex min-h-[82px] flex-col items-center justify-center gap-1.5 rounded-[var(--radius-window)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/96 p-2 text-center shadow-[var(--shadow-hard-sm)]"
                          >
                            <ContactMailIcon className="h-8 w-8" />
                            <span className="font-sans text-[11px] font-bold text-[var(--color-ink-primary)]">
                              Contact
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={openSettingsModal}
                            className="flex min-h-[82px] flex-col items-center justify-center gap-1.5 rounded-[var(--radius-window)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/96 p-2 text-center shadow-[var(--shadow-hard-sm)]"
                          >
                            <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className="h-8 w-8">
                              <rect x="3" y="3" width="22" height="22" rx="5" fill="#E3DAC8" stroke="#2B2723" strokeWidth="1.8" />
                              <circle cx="14" cy="14" r="4" fill="#FAF6ED" stroke="#2B2723" strokeWidth="1.8" />
                              <path
                                d="M14 6.5V8.5M14 19.5V21.5M6.5 14H8.5M19.5 14H21.5M8.7 8.7L10.1 10.1M17.9 17.9L19.3 19.3M19.3 8.7L17.9 10.1M10.1 17.9L8.7 19.3"
                                stroke="#2B2723"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                              />
                            </svg>
                            <span className="font-sans text-[11px] font-bold text-[var(--color-ink-primary)]">
                              Wallpapers
                            </span>
                          </button>
                        </div>
                      </div>
                    </section>
                  ) : null}

                  {orderedWindows.map((win) => {
                    const descriptor = APP_DESCRIPTORS.find((item) => item.id === win.id);
                    const Comp = loadedComponents[win.id];
                    const isFocused = activeWindowId === win.id;
                    const modalCovering =
                      isContactOpen || isQuickLauncherOpen || isSettingsOpen || isAssistantOpen;
                    const overlappedByHigherWindow = orderedWindows.some((other) => {
                      if (other.id === win.id || other.isMinimized || other.zIndex <= win.zIndex) {
                        return false;
                      }
                      const a = win.bounds;
                      const b = other.bounds;
                      return (
                        a.x < b.x + b.width &&
                        a.x + a.width > b.x &&
                        a.y < b.y + b.height &&
                        a.y + a.height > b.y
                      );
                    });
                    const isWindowOccluded = win.isMinimized || modalCovering || overlappedByHigherWindow;
                    return (
                      <WindowFrame
                        key={win.id}
                        instance={win}
                        descriptor={descriptor}
                        isActive={isFocused}
                        workspaceWidth={workspace.width}
                        workspaceHeight={workspace.height}
                        onFocus={() => handleFocusApp(win.id)}
                        onMinimize={() => {
                          minimizeAppInStore(win.id);
                          setAnnouncement(`${descriptor?.label ?? win.id} minimized.`);
                        }}
                        onMobileHome={handleMobileHome}
                        onToggleMaximize={() => toggleMaximizeInStore(win.id)}
                        onClose={() => {
                          closeAppInStore(win.id);
                          const nextActiveId = store.getState().activeWindowId;
                          const nextDescriptor = APP_DESCRIPTORS.find((item) => item.id === nextActiveId);
                          syncHistoryRoute(nextDescriptor?.routePath ?? '/', true);
                          setAnnouncement(`${descriptor?.label ?? win.id} closed.`);
                        }}
                        onUpdateBounds={(bounds) => setWindowBoundsInStore(win.id, bounds)}
                      >
                        <AppErrorBoundary appTitle={descriptor?.label ?? 'Application'}>
                          {Comp !== undefined ? (
                            <Comp
                              onOpenApp={handleOpenApp}
                              onOpenContact={openContactModal}
                              isWindowOccluded={isWindowOccluded}
                            />
                          ) : (
                            <p className="p-4 font-mono text-xs text-[var(--color-ink-secondary)]">
                              Loading {descriptor?.label ?? win.id}...
                            </p>
                          )}
                        </AppErrorBoundary>
                      </WindowFrame>
                    );
                  })}

                  <OnboardingTourOverlay
                    phase={onboardingPhase}
                    stepIndex={tourStepIndex}
                    onStartExploring={handleStartExploring}
                    onStartTour={handleStartTour}
                    onSkipTour={handleSkipOrFinishTour}
                    onChangeStep={setTourStepIndex}
                    onFinishTour={handleSkipOrFinishTour}
                    onNavigateForStep={handleNavigateForTourStep}
                  />
                </main>
              </div>

              <FloatingDock
                windows={windows}
                activeWindowId={activeWindowId}
                onDockAppClick={handleDockClick}
                onOpenContact={openContactModal}
                onOpenQuickLauncher={openQuickLauncher}
                onOpenSettings={openSettingsModal}
                onResetWorkspace={handleResetAllWindows}
                onShowMobileLauncher={handleMobileHome}
              />

              {!isAssistantOpen ? (
                <button
                  type="button"
                  onClick={openAssistantModal}
                  aria-label="Open Kundan AI Portfolio Assistant"
                  aria-expanded={isAssistantOpen}
                  title="Ask Kundan's AI Portfolio Assistant"
                  className="fixed right-3 bottom-[72px] z-[680] inline-flex items-center gap-2 rounded-full border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)]/96 px-3 py-1.5 font-sans text-xs font-bold text-[var(--color-ink-primary)] shadow-[var(--shadow-hard-sm)] transition-transform motion-safe:hover:-translate-y-0.5 hover:bg-[var(--color-teal-tint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)] lg:right-4 lg:bottom-4"
                >
                  <AssistantBotIcon className="h-5 w-5 shrink-0" />
                  <span>Ask AI</span>
                  <span className="hidden sm:inline rounded-full border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--color-teal-primary)]">
                    Guide
                  </span>
                </button>
              ) : null}
            </div>

            <QuickLauncher
              isOpen={isQuickLauncherOpen}
              onClose={closeQuickLauncher}
              onSelectApp={handleOpenApp}
              onOpenSettings={openSettingsModal}
            />

            <ContactModal isOpen={isContactOpen} onClose={closeContactModal} />

            <SettingsModal
              isOpen={isSettingsOpen}
              currentWallpaper={wallpaperTheme}
              reducedMotionOverride={reducedMotionOverride}
              onClose={closeSettingsModal}
              onApplyWallpaper={(theme) => {
                setWallpaperTheme(theme);
                setAnnouncement(`Wallpaper applied: ${theme}.`);
              }}
              onResetWallpaper={() => {
                resetWallpaperTheme();
                setAnnouncement('Wallpaper reset to Horizon Slate.');
              }}
              onToggleReducedMotion={toggleReducedMotion}
              onResetOnboarding={handleResetOnboarding}
            />

            <PortfolioAssistantDrawer
              isOpen={isAssistantOpen}
              onClose={closeAssistantModal}
              onOpenApp={handleOpenApp}
              onBackgroundOpenApp={(appId) => {
                const descriptor = APP_DESCRIPTORS.find((item) => item.id === appId);
                openAppInStore(appId, descriptor?.windowTitle);
                void ensureComponentLoaded(appId);
                if (descriptor !== undefined) {
                  syncHistoryRoute(descriptor.routePath);
                }
                setAnnouncement(`${descriptor?.label ?? appId} prepared in workspace.`);
              }}
              onOpenContact={openContactModal}
              onStartTour={handleStartTour}
            />
          </div>
        </LazyMotion>
      </MotionConfig>
    </WindowStoreContext.Provider>
  );
}
