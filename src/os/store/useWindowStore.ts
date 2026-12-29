import { createContext, useContext } from 'react';
import { create, createStore, useStore, type StoreApi } from 'zustand';
import { APP_DESCRIPTORS } from '../registry.ts';
import type { AppId } from '../../data/verified/types.ts';

export type WindowMode = 'normal' | 'maximized';

export interface WindowBounds {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface WorkspaceDimensions {
  readonly width: number;
  readonly height: number;
  readonly viewportWidth?: number | undefined;
}

export interface WindowInstance {
  readonly id: AppId;
  readonly title: string;
  readonly mode: WindowMode;
  readonly autoMaximizedByViewport?: boolean;
  readonly isMinimized: boolean;
  readonly zIndex: number;
  readonly bounds: WindowBounds;
  readonly restoreBounds: WindowBounds | null;
  readonly minWidth: number;
  readonly minHeight: number;
  readonly openedAt: number;
}

export interface WindowManagerState {
  readonly windows: Partial<Record<AppId, WindowInstance>>;
  readonly focusOrder: readonly AppId[];
  readonly activeWindowId: AppId | null;
  readonly nextZIndex: number;
  readonly workspace: WorkspaceDimensions;
  readonly isContactOpen: boolean;
  readonly isQuickLauncherOpen: boolean;
  readonly isSettingsOpen: boolean;
  readonly isAssistantOpen: boolean;
  readonly openApp: (id: AppId, title?: string) => void;
  readonly focusApp: (id: AppId) => void;
  readonly minimizeApp: (id: AppId) => void;
  readonly minimizeAll: () => void;
  readonly toggleMaximizeApp: (id: AppId) => void;
  readonly closeApp: (id: AppId) => void;
  readonly setWindowBounds: (id: AppId, bounds: WindowBounds) => void;
  readonly setWorkspaceDimensions: (width: number, height: number, viewportWidth?: number) => void;
  readonly resetWorkspace: () => void;
  readonly openContactModal: () => void;
  readonly closeContactModal: () => void;
  readonly openQuickLauncher: () => void;
  readonly closeQuickLauncher: () => void;
  readonly openSettingsModal: () => void;
  readonly closeSettingsModal: () => void;
  readonly openAssistantModal: () => void;
  readonly closeAssistantModal: () => void;
}

const DEFAULT_MIN_WIDTH = 360;
const DEFAULT_MIN_HEIGHT = 280;
const MIN_VISIBLE_TITLEBAR_X = 160;
const DOCK_RESERVE_PX = 84;

const DEFAULT_APP_SIZES: Readonly<Partial<Record<AppId, { width: number; height: number }>>> = {
  about: { width: 560, height: 495 },
  projects: { width: 620, height: 450 },
  resume: { width: 740, height: 520 },
  terminal: { width: 540, height: 320 },
  personal: { width: 740, height: 560 }
};

function getTitleForApp(id: AppId, overrideTitle?: string): string {
  if (overrideTitle !== undefined) {
    return overrideTitle;
  }
  const descriptor = APP_DESCRIPTORS.find((item) => item.id === id);
  return descriptor?.windowTitle ?? id;
}

export function clampWindowBounds(
  bounds: WindowBounds,
  workspace: WorkspaceDimensions,
  minWidth = DEFAULT_MIN_WIDTH,
  minHeight = DEFAULT_MIN_HEIGHT,
  fitInside = false
): WindowBounds {
  const effectiveMinW = Math.min(minWidth, Math.max(240, workspace.width - 16));
  const availableH = Math.max(180, workspace.height - DOCK_RESERVE_PX - (fitInside ? 8 : 0));
  const effectiveMinH = Math.min(minHeight, availableH);
  const clampedW = Math.round(Math.max(effectiveMinW, Math.min(bounds.width, workspace.width - (fitInside ? 24 : 0))));
  const clampedH = Math.round(Math.max(effectiveMinH, Math.min(bounds.height, availableH)));
  const maxX = fitInside
    ? Math.max(0, workspace.width - clampedW - 12)
    : Math.max(0, workspace.width - Math.min(MIN_VISIBLE_TITLEBAR_X, clampedW));
  const minX = fitInside ? 8 : Math.min(0, -(clampedW - Math.min(MIN_VISIBLE_TITLEBAR_X, clampedW)));
  const clampedX = Math.round(Math.max(minX, Math.min(bounds.x, maxX)));
  const maxY = Math.max(0, workspace.height - DOCK_RESERVE_PX - clampedH);
  const clampedY = Math.round(Math.max(0, Math.min(bounds.y, maxY)));
  return { x: clampedX, y: clampedY, width: clampedW, height: clampedH };
}

function buildResponsiveDesktopTriple(workspace: WorkspaceDimensions): {
  about: WindowBounds;
  terminal: WindowBounds;
  projects: WindowBounds;
} {
  if (workspace.width >= 1160) {
    return {
      about: { x: 24, y: 24, width: 560, height: 495 },
      terminal: { x: 604, y: 20, width: 520, height: 300 },
      projects: { x: 618, y: 266, width: 530, height: 345 }
    };
  }
  const leftW = Math.min(430, Math.max(360, Math.round(workspace.width * 0.45)));
  const rightW = Math.min(450, Math.max(360, Math.round(workspace.width * 0.48)));
  return {
    about: clampWindowBounds({ x: 16, y: 22, width: leftW, height: 410 }, workspace, DEFAULT_MIN_WIDTH, DEFAULT_MIN_HEIGHT, true),
    terminal: clampWindowBounds(
      { x: Math.max(16, workspace.width - rightW - 16), y: 18, width: rightW, height: 270 },
      workspace,
      DEFAULT_MIN_WIDTH,
      DEFAULT_MIN_HEIGHT,
      true
    ),
    projects: clampWindowBounds(
      { x: Math.max(16, workspace.width - rightW - 12), y: 230, width: rightW - 12, height: 265 },
      workspace,
      DEFAULT_MIN_WIDTH,
      DEFAULT_MIN_HEIGHT,
      true
    )
  };
}

export function normalizeZIndices(
  windows: Partial<Record<AppId, WindowInstance>>
): { windows: Partial<Record<AppId, WindowInstance>>; nextZIndex: number } {
  const entries = Object.values(windows)
    .filter((win): win is WindowInstance => win !== undefined)
    .sort((a, b) => a.zIndex - b.zIndex || a.openedAt - b.openedAt);
  const updated: Partial<Record<AppId, WindowInstance>> = {};
  entries.forEach((win, index) => {
    updated[win.id] = { ...win, zIndex: 100 + index };
  });
  return { windows: updated, nextZIndex: 100 + entries.length };
}

function getNextFocusedId(
  focusOrder: readonly AppId[],
  windows: Partial<Record<AppId, WindowInstance>>,
  excludingId?: AppId
): AppId | null {
  for (let i = focusOrder.length - 1; i >= 0; i--) {
    const candidate = focusOrder[i];
    if (candidate === undefined || candidate === excludingId) {
      continue;
    }
    const inst = windows[candidate];
    if (inst !== undefined && !inst.isMinimized) {
      return candidate;
    }
  }
  return null;
}

export function createInitialWindowState(initialAppId: AppId = 'about'): {
  windows: Partial<Record<AppId, WindowInstance>>;
  focusOrder: readonly AppId[];
  activeWindowId: AppId | null;
  nextZIndex: number;
} {
  if (initialAppId === 'about') {
    const aboutBounds: WindowBounds = { x: 28, y: 40, width: 470, height: 435 };
    const terminalBounds: WindowBounds = { x: 528, y: 24, width: 515, height: 295 };
    const projectsBounds: WindowBounds = { x: 618, y: 246, width: 465, height: 280 };

    return {
      windows: {
        terminal: {
          id: 'terminal',
          title: 'Terminal',
          mode: 'normal',
          isMinimized: false,
          zIndex: 100,
          bounds: terminalBounds,
          restoreBounds: terminalBounds,
          minWidth: DEFAULT_MIN_WIDTH,
          minHeight: DEFAULT_MIN_HEIGHT,
          openedAt: 1
        },
        projects: {
          id: 'projects',
          title: 'Project Studio',
          mode: 'normal',
          isMinimized: false,
          zIndex: 101,
          bounds: projectsBounds,
          restoreBounds: projectsBounds,
          minWidth: DEFAULT_MIN_WIDTH,
          minHeight: DEFAULT_MIN_HEIGHT,
          openedAt: 2
        },
        about: {
          id: 'about',
          title: 'Finder — About Me',
          mode: 'normal',
          isMinimized: false,
          zIndex: 102,
          bounds: aboutBounds,
          restoreBounds: aboutBounds,
          minWidth: DEFAULT_MIN_WIDTH,
          minHeight: DEFAULT_MIN_HEIGHT,
          openedAt: 3
        }
      },
      focusOrder: ['terminal', 'projects', 'about'],
      activeWindowId: 'about',
      nextZIndex: 103
    };
  }

  const preferredSize = DEFAULT_APP_SIZES[initialAppId] ?? { width: 720, height: 460 };
  const initialBounds: WindowBounds = clampWindowBounds(
    {
      x: 42,
      y: 28,
      width: preferredSize.width,
      height: preferredSize.height
    },
    { width: 1200, height: 720 },
    DEFAULT_MIN_WIDTH,
    DEFAULT_MIN_HEIGHT,
    true
  );
  const initialWin: WindowInstance = {
    id: initialAppId,
    title: getTitleForApp(initialAppId),
    mode: 'normal',
    isMinimized: false,
    zIndex: 100,
    bounds: initialBounds,
    restoreBounds: initialBounds,
    minWidth: DEFAULT_MIN_WIDTH,
    minHeight: DEFAULT_MIN_HEIGHT,
    openedAt: 1
  };
  return {
    windows: { [initialAppId]: initialWin },
    focusOrder: [initialAppId],
    activeWindowId: initialAppId,
    nextZIndex: 101
  };
}

function buildMaximizedBounds(workspace: WorkspaceDimensions): WindowBounds {
  const safeMinW = Math.min(DEFAULT_MIN_WIDTH, Math.max(240, workspace.width - 16));
  const safeMinH = Math.min(DEFAULT_MIN_HEIGHT, Math.max(200, workspace.height - DOCK_RESERVE_PX - 16));
  return {
    x: 8,
    y: 8,
    width: Math.max(safeMinW, workspace.width - 16),
    height: Math.max(safeMinH, workspace.height - DOCK_RESERVE_PX - 16)
  };
}

function createWindowStateCreator(initialAppId: AppId = 'about') {
  const boot = createInitialWindowState(initialAppId);

  return (
    set: (
      partial:
        | Partial<WindowManagerState>
        | ((state: WindowManagerState) => Partial<WindowManagerState>)
    ) => void,
    get: () => WindowManagerState
  ): WindowManagerState => ({
    windows: boot.windows,
    focusOrder: boot.focusOrder,
    activeWindowId: boot.activeWindowId,
    nextZIndex: boot.nextZIndex,
    workspace: { width: 1200, height: 720 },
    isContactOpen: false,
    isQuickLauncherOpen: false,
    isSettingsOpen: false,
    isAssistantOpen: false,

    openApp: (id, title) => {
      const state = get();
      const existing = state.windows[id];
      const zNext = state.nextZIndex > 450 ? normalizeZIndices(state.windows) : null;
      const baseWindows = zNext ? zNext.windows : state.windows;
      const allocZ = zNext ? zNext.nextZIndex : state.nextZIndex;
      const nextOrder = [...state.focusOrder.filter((item) => item !== id), id];

      if (existing !== undefined) {
        set({
          windows: {
            ...baseWindows,
            [id]: { ...existing, isMinimized: false, zIndex: allocZ }
          },
          focusOrder: nextOrder,
          activeWindowId: id,
          nextZIndex: allocZ + 1,
          isQuickLauncherOpen: false
        });
        return;
      }

      const offsetCount = Object.keys(baseWindows).length;
      const preferred = DEFAULT_APP_SIZES[id] ?? { width: 720, height: 460 };
      const rawBounds: WindowBounds = {
        x: 42 + (offsetCount % 5) * 32,
        y: 24 + (offsetCount % 5) * 26,
        width: preferred.width,
        height: preferred.height
      };
      const effectiveViewportW = state.workspace.viewportWidth ?? state.workspace.width;
      const clampedNormal = clampWindowBounds(rawBounds, state.workspace, DEFAULT_MIN_WIDTH, DEFAULT_MIN_HEIGHT, true);
      const isTabletAutoMax = effectiveViewportW >= 768 && effectiveViewportW < 1024;
      const bounds = isTabletAutoMax ? buildMaximizedBounds(state.workspace) : clampedNormal;

      const created: WindowInstance = {
        id,
        title: getTitleForApp(id, title),
        mode: isTabletAutoMax ? 'maximized' : 'normal',
        isMinimized: false,
        zIndex: allocZ,
        bounds,
        restoreBounds: clampedNormal,
        minWidth: DEFAULT_MIN_WIDTH,
        minHeight: DEFAULT_MIN_HEIGHT,
        openedAt: Date.now() + allocZ
      };

      set({
        windows: { ...baseWindows, [id]: created },
        focusOrder: nextOrder,
        activeWindowId: id,
        nextZIndex: allocZ + 1,
        isQuickLauncherOpen: false
      });
    },

    focusApp: (id) => {
      const state = get();
      const existing = state.windows[id];
      if (existing === undefined) {
        return;
      }
      const zNext = state.nextZIndex > 450 ? normalizeZIndices(state.windows) : null;
      const baseWindows = zNext ? zNext.windows : state.windows;
      const allocZ = zNext ? zNext.nextZIndex : state.nextZIndex;
      const target = baseWindows[id] ?? existing;
      set({
        windows: {
          ...baseWindows,
          [id]: { ...target, isMinimized: false, zIndex: allocZ }
        },
        focusOrder: [...state.focusOrder.filter((item) => item !== id), id],
        activeWindowId: id,
        nextZIndex: allocZ + 1
      });
    },

    minimizeApp: (id) => {
      const state = get();
      const existing = state.windows[id];
      if (existing === undefined) {
        return;
      }
      const updatedWindows = { ...state.windows, [id]: { ...existing, isMinimized: true } };
      const nextActive =
        state.activeWindowId === id ? getNextFocusedId(state.focusOrder, updatedWindows, id) : state.activeWindowId;
      set({ windows: updatedWindows, activeWindowId: nextActive });
    },

    minimizeAll: () => {
      const state = get();
      const updated: Partial<Record<AppId, WindowInstance>> = {};
      for (const win of Object.values(state.windows)) {
        if (win !== undefined) {
          updated[win.id] = { ...win, isMinimized: true };
        }
      }
      set({ windows: updated, activeWindowId: null });
    },

    toggleMaximizeApp: (id) => {
      const state = get();
      const existing = state.windows[id];
      if (existing === undefined) {
        return;
      }
      if (existing.mode === 'maximized') {
        const restored = clampWindowBounds(existing.restoreBounds ?? existing.bounds, state.workspace);
        set({
          windows: {
            ...state.windows,
            [id]: { ...existing, mode: 'normal', autoMaximizedByViewport: false, bounds: restored }
          }
        });
        return;
      }
      set({
        windows: {
          ...state.windows,
          [id]: {
            ...existing,
            mode: 'maximized',
            autoMaximizedByViewport: false,
            restoreBounds: existing.bounds,
            bounds: buildMaximizedBounds(state.workspace)
          }
        }
      });
    },

    closeApp: (id) => {
      const state = get();
      const remaining: Partial<Record<AppId, WindowInstance>> = { ...state.windows };
      delete remaining[id];
      const nextOrder = state.focusOrder.filter((item) => item !== id);
      const nextActive =
        state.activeWindowId === id ? getNextFocusedId(nextOrder, remaining) : state.activeWindowId;
      set({
        windows: remaining,
        focusOrder: nextOrder,
        activeWindowId: nextActive
      });
    },

    setWindowBounds: (id, rawBounds) => {
      const state = get();
      const existing = state.windows[id];
      if (existing === undefined) {
        return;
      }
      const clamped = clampWindowBounds(rawBounds, state.workspace, existing.minWidth, existing.minHeight);
      set({
        windows: {
          ...state.windows,
          [id]: {
            ...existing,
            bounds: clamped,
            restoreBounds: existing.mode === 'normal' ? clamped : existing.restoreBounds
          }
        }
      });
    },

    setWorkspaceDimensions: (width, height, viewportWidth) => {
      const state = get();
      const effectiveViewportW = viewportWidth ?? width;
      const nextWorkspace: WorkspaceDimensions = { width, height, viewportWidth: effectiveViewportW };
      if (effectiveViewportW < 768) {
        set({ workspace: nextWorkspace });
        return;
      }
      const responsiveBoot = effectiveViewportW < 1260 ? buildResponsiveDesktopTriple(nextWorkspace) : null;
      const reclamped: Partial<Record<AppId, WindowInstance>> = {};
      for (const win of Object.values(state.windows)) {
        if (win === undefined) {
          continue;
        }
        if (effectiveViewportW >= 1024 && win.autoMaximizedByViewport === true) {
          const restored = clampWindowBounds(
            win.restoreBounds ?? win.bounds,
            nextWorkspace,
            win.minWidth,
            win.minHeight,
            win.openedAt <= 3 && effectiveViewportW < 1260
          );
          reclamped[win.id] = {
            ...win,
            mode: 'normal',
            autoMaximizedByViewport: false,
            bounds: restored,
            restoreBounds: null
          };
          continue;
        }
        if (win.mode === 'maximized' || (effectiveViewportW < 1024 && !win.isMinimized)) {
          reclamped[win.id] = {
            ...win,
            mode: 'maximized',
            autoMaximizedByViewport: win.mode === 'normal' ? true : Boolean(win.autoMaximizedByViewport),
            restoreBounds: win.restoreBounds ?? win.bounds,
            bounds: buildMaximizedBounds(nextWorkspace)
          };
          continue;
        }
        const fitBootWindow = win.openedAt <= 3 && responsiveBoot !== null;
        const baseBounds =
          fitBootWindow && win.id === 'about'
            ? responsiveBoot.about
            : fitBootWindow && win.id === 'terminal'
              ? responsiveBoot.terminal
              : fitBootWindow && win.id === 'projects'
                ? responsiveBoot.projects
                : win.bounds;
        reclamped[win.id] = {
          ...win,
          bounds: clampWindowBounds(baseBounds, nextWorkspace, win.minWidth, win.minHeight, fitBootWindow)
        };
      }
      set({ workspace: nextWorkspace, windows: reclamped });
    },

    resetWorkspace: () => {
      const state = get();
      const resetBoot = createInitialWindowState('about');
      const responsive = buildResponsiveDesktopTriple(state.workspace);
      const clampedWindows: Partial<Record<AppId, WindowInstance>> = {};
      for (const win of Object.values(resetBoot.windows)) {
        if (win !== undefined) {
          const targetBounds =
            win.id === 'about'
              ? responsive.about
              : win.id === 'terminal'
                ? responsive.terminal
                : win.id === 'projects'
                  ? responsive.projects
                  : win.bounds;
          const clamped = clampWindowBounds(targetBounds, state.workspace, win.minWidth, win.minHeight, true);
          clampedWindows[win.id] = {
            ...win,
            bounds: clamped,
            restoreBounds: clamped
          };
        }
      }
      set({
        windows: clampedWindows,
        focusOrder: resetBoot.focusOrder,
        activeWindowId: resetBoot.activeWindowId,
        nextZIndex: resetBoot.nextZIndex,
        isContactOpen: false,
        isQuickLauncherOpen: false,
        isSettingsOpen: false,
        isAssistantOpen: false
      });
    },

    openContactModal: () =>
      set({ isContactOpen: true, isQuickLauncherOpen: false, isSettingsOpen: false, isAssistantOpen: false }),
    closeContactModal: () => set({ isContactOpen: false }),
    openQuickLauncher: () =>
      set({ isQuickLauncherOpen: true, isContactOpen: false, isSettingsOpen: false, isAssistantOpen: false }),
    closeQuickLauncher: () => set({ isQuickLauncherOpen: false }),
    openSettingsModal: () =>
      set({ isSettingsOpen: true, isContactOpen: false, isQuickLauncherOpen: false, isAssistantOpen: false }),
    closeSettingsModal: () => set({ isSettingsOpen: false }),
    openAssistantModal: () =>
      set({ isAssistantOpen: true, isContactOpen: false, isQuickLauncherOpen: false, isSettingsOpen: false }),
    closeAssistantModal: () => set({ isAssistantOpen: false })
  });
}

export function createWindowStore(initialAppId: AppId = 'about'): StoreApi<WindowManagerState> {
  return createStore<WindowManagerState>(createWindowStateCreator(initialAppId));
}

export const useWindowStore = create<WindowManagerState>(createWindowStateCreator('about'));

export const WindowStoreContext = createContext<StoreApi<WindowManagerState> | null>(null);

export function useWindowManager<T>(selector: (state: WindowManagerState) => T): T {
  const contextualStore = useContext(WindowStoreContext);
  return useStore(contextualStore ?? useWindowStore, selector);
}
