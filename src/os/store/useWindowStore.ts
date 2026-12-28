import { create } from 'zustand';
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
}

export interface WindowInstance {
  readonly id: AppId;
  readonly title: string;
  readonly mode: WindowMode;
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
  readonly openApp: (id: AppId, title?: string) => void;
  readonly focusApp: (id: AppId) => void;
  readonly minimizeApp: (id: AppId) => void;
  readonly toggleMaximizeApp: (id: AppId) => void;
  readonly closeApp: (id: AppId) => void;
  readonly setWindowBounds: (id: AppId, bounds: WindowBounds) => void;
  readonly setWorkspaceDimensions: (width: number, height: number) => void;
}

const DEFAULT_MIN_WIDTH = 360;
const DEFAULT_MIN_HEIGHT = 280;
const MIN_VISIBLE_TITLEBAR_X = 160;
const DOCK_RESERVE_PX = 76;

export function clampWindowBounds(
  bounds: WindowBounds,
  workspace: WorkspaceDimensions,
  minWidth = DEFAULT_MIN_WIDTH,
  minHeight = DEFAULT_MIN_HEIGHT
): WindowBounds {
  const effectiveMinW = Math.min(minWidth, Math.max(240, workspace.width - 16));
  const effectiveMinH = Math.min(minHeight, Math.max(200, workspace.height - DOCK_RESERVE_PX));
  const clampedW = Math.round(Math.max(effectiveMinW, Math.min(bounds.width, workspace.width)));
  const clampedH = Math.round(
    Math.max(effectiveMinH, Math.min(bounds.height, Math.max(effectiveMinH, workspace.height - DOCK_RESERVE_PX)))
  );
  const maxX = Math.max(0, workspace.width - Math.min(MIN_VISIBLE_TITLEBAR_X, clampedW));
  const minX = Math.min(0, -(clampedW - Math.min(MIN_VISIBLE_TITLEBAR_X, clampedW)));
  const clampedX = Math.round(Math.max(minX, Math.min(bounds.x, maxX)));
  const maxY = Math.max(0, workspace.height - DOCK_RESERVE_PX - 44);
  const clampedY = Math.round(Math.max(0, Math.min(bounds.y, maxY)));
  return { x: clampedX, y: clampedY, width: clampedW, height: clampedH };
}

export function normalizeZIndices(
  windows: Partial<Record<AppId, WindowInstance>>
): { windows: Partial<Record<AppId, WindowInstance>>; nextZIndex: number } {
  const entries = Object.values(windows).filter((win): win is WindowInstance => win !== undefined).sort(
    (a, b) => a.zIndex - b.zIndex || a.openedAt - b.openedAt
  );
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
  const initialBounds: WindowBounds = { x: 48, y: 28, width: 760, height: 480 };
  const initialWin: WindowInstance = {
    id: initialAppId,
    title: initialAppId === 'about' ? 'About Me — Personal Developer OS' : initialAppId,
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

const BOOT_STATE = createInitialWindowState('about');

export const useWindowStore = create<WindowManagerState>((set, get) => ({
  windows: BOOT_STATE.windows,
  focusOrder: BOOT_STATE.focusOrder,
  activeWindowId: BOOT_STATE.activeWindowId,
  nextZIndex: BOOT_STATE.nextZIndex,
  workspace: { width: 1200, height: 720 },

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
        nextZIndex: allocZ + 1
      });
      return;
    }

    const offsetCount = Object.keys(baseWindows).length;
    const rawBounds: WindowBounds = {
      x: 56 + offsetCount * 24,
      y: 32 + offsetCount * 24,
      width: 720,
      height: 460
    };
    const bounds = clampWindowBounds(rawBounds, state.workspace);
    const created: WindowInstance = {
      id,
      title: title ?? id,
      mode: 'normal',
      isMinimized: false,
      zIndex: allocZ,
      bounds,
      restoreBounds: bounds,
      minWidth: DEFAULT_MIN_WIDTH,
      minHeight: DEFAULT_MIN_HEIGHT,
      openedAt: allocZ
    };
    set({
      windows: { ...baseWindows, [id]: created },
      focusOrder: nextOrder,
      activeWindowId: id,
      nextZIndex: allocZ + 1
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
          [id]: { ...existing, mode: 'normal', bounds: restored }
        }
      });
      return;
    }
    const maxBounds: WindowBounds = {
      x: 8,
      y: 8,
      width: Math.max(DEFAULT_MIN_WIDTH, state.workspace.width - 16),
      height: Math.max(DEFAULT_MIN_HEIGHT, state.workspace.height - DOCK_RESERVE_PX - 16)
    };
    set({
      windows: {
        ...state.windows,
        [id]: {
          ...existing,
          mode: 'maximized',
          restoreBounds: existing.bounds,
          bounds: maxBounds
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

  setWorkspaceDimensions: (width, height) => {
    const state = get();
    const nextWorkspace = { width, height };
    if (width < 768) {
      set({ workspace: nextWorkspace });
      return;
    }
    const reclamped: Partial<Record<AppId, WindowInstance>> = {};
    for (const win of Object.values(state.windows)) {
      if (win === undefined) {
        continue;
      }
      reclamped[win.id] = {
        ...win,
        bounds: clampWindowBounds(win.bounds, nextWorkspace, win.minWidth, win.minHeight)
      };
    }
    set({ workspace: nextWorkspace, windows: reclamped });
  }
}));
