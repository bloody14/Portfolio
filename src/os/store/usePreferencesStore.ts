import { create } from 'zustand';
import { safeJsonParse } from '../../lib/safeJsonParse.ts';

const STORAGE_KEY = 'pdos.prefs.v1';
const MAX_STORAGE_BYTES = 2048;

export type WallpaperTheme = 'horizon' | 'parchment' | 'dusk';

const WALLPAPER_ORDER: readonly WallpaperTheme[] = ['horizon', 'parchment', 'dusk'];

export interface PreferencesState {
  readonly reducedMotionOverride: boolean;
  readonly soundEnabled: boolean;
  readonly wallpaperTheme: WallpaperTheme;
  readonly hydratedFromStorage: boolean;
  readonly toggleReducedMotion: () => void;
  readonly toggleSound: () => void;
  readonly cycleWallpaper: () => void;
  readonly setWallpaperTheme: (theme: WallpaperTheme) => void;
  readonly hydratePreferences: () => void;
}

function isPrefsRecord(
  value: unknown
): value is {
  reducedMotionOverride?: boolean;
  soundEnabled?: boolean;
  wallpaperTheme?: string;
} {
  return typeof value === 'object' && value !== null;
}

function isWallpaperTheme(val: unknown): val is WallpaperTheme {
  return val === 'horizon' || val === 'parchment' || val === 'dusk';
}

function persistPreferences(
  reducedMotionOverride: boolean,
  soundEnabled: boolean,
  wallpaperTheme: WallpaperTheme
): void {
  try {
    const serialized = JSON.stringify({ reducedMotionOverride, soundEnabled, wallpaperTheme });
    if (serialized.length <= MAX_STORAGE_BYTES) {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    }
  } catch {
    // Fallback silently when storage is restricted
  }
}

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  reducedMotionOverride: false,
  soundEnabled: false,
  wallpaperTheme: 'horizon',
  hydratedFromStorage: false,

  toggleReducedMotion: () => {
    const next = !get().reducedMotionOverride;
    set({ reducedMotionOverride: next });
    persistPreferences(next, get().soundEnabled, get().wallpaperTheme);
  },

  toggleSound: () => {
    const next = !get().soundEnabled;
    set({ soundEnabled: next });
    persistPreferences(get().reducedMotionOverride, next, get().wallpaperTheme);
  },

  cycleWallpaper: () => {
    const curIdx = WALLPAPER_ORDER.indexOf(get().wallpaperTheme);
    const next = WALLPAPER_ORDER[(curIdx + 1) % WALLPAPER_ORDER.length] ?? 'horizon';
    set({ wallpaperTheme: next });
    persistPreferences(get().reducedMotionOverride, get().soundEnabled, next);
  },

  setWallpaperTheme: (theme) => {
    set({ wallpaperTheme: theme });
    persistPreferences(get().reducedMotionOverride, get().soundEnabled, theme);
  },

  hydratePreferences: () => {
    if (get().hydratedFromStorage) {
      return;
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw !== null && raw.length <= MAX_STORAGE_BYTES) {
        const parsed = safeJsonParse(raw, MAX_STORAGE_BYTES, 4);
        if (isPrefsRecord(parsed)) {
          set({
            reducedMotionOverride: parsed.reducedMotionOverride === true,
            soundEnabled: parsed.soundEnabled === true,
            wallpaperTheme: isWallpaperTheme(parsed.wallpaperTheme) ? parsed.wallpaperTheme : 'horizon',
            hydratedFromStorage: true
          });
          return;
        }
      }
    } catch {
      // Ignore corrupt storage and restore safe defaults
    }
    set({ hydratedFromStorage: true });
  }
}));
