import { create } from 'zustand';
import { safeJsonParse } from '../../lib/safeJsonParse.ts';

const STORAGE_KEY = 'pdos.prefs.v1';
const MAX_STORAGE_BYTES = 2048;

export type WallpaperTheme = 'horizon' | 'parchment' | 'dusk' | 'sage' | 'terracotta';

export const WALLPAPER_OPTIONS: readonly {
  readonly id: WallpaperTheme;
  readonly label: string;
  readonly description: string;
  readonly swatchGradient: string;
}[] = [
  {
    id: 'horizon',
    label: 'Horizon Slate',
    description: 'Layered misty coastal hills in muted slate-blue.',
    swatchGradient: 'linear-gradient(180deg, #DCE7F0 0%, #89A6C0 55%, #435F7A 100%)'
  },
  {
    id: 'parchment',
    label: 'Warm Parchment',
    description: 'Warm cream desk canvas with fine drafting dots.',
    swatchGradient: 'linear-gradient(180deg, #FAF6ED 0%, #EDE6D7 100%)'
  },
  {
    id: 'dusk',
    label: 'Dusk Cosmic',
    description: 'Twilight indigo & teal gradient with soft night stars.',
    swatchGradient: 'linear-gradient(160deg, #272A36 0%, #3E3951 50%, #47686D 100%)'
  },
  {
    id: 'sage',
    label: 'Sage Valley',
    description: 'Muted alpine sage meadow layers for calm focus.',
    swatchGradient: 'linear-gradient(180deg, #E2EDE3 0%, #9BB8A0 55%, #4B6A53 100%)'
  },
  {
    id: 'terracotta',
    label: 'Terracotta Sunset',
    description: 'Warm adobe canyon ridges & toasted ochre sky.',
    swatchGradient: 'linear-gradient(180deg, #F5E5D1 0%, #DDA77B 55%, #9C4E3C 100%)'
  }
];

export interface PreferencesState {
  readonly reducedMotionOverride: boolean;
  readonly soundEnabled: boolean;
  readonly wallpaperTheme: WallpaperTheme;
  readonly welcomeDismissed: boolean;
  readonly hydratedFromStorage: boolean;
  readonly toggleReducedMotion: () => void;
  readonly toggleSound: () => void;
  readonly cycleWallpaper: () => void;
  readonly setWallpaperTheme: (theme: WallpaperTheme) => void;
  readonly resetWallpaperTheme: () => void;
  readonly dismissWelcome: () => void;
  readonly reopenWelcome: () => void;
  readonly hydratePreferences: () => void;
}

function isPrefsRecord(
  value: unknown
): value is {
  reducedMotionOverride?: boolean;
  soundEnabled?: boolean;
  wallpaperTheme?: string;
  welcomeDismissed?: boolean;
} {
  return typeof value === 'object' && value !== null;
}

function isWallpaperTheme(val: unknown): val is WallpaperTheme {
  return (
    val === 'horizon' ||
    val === 'parchment' ||
    val === 'dusk' ||
    val === 'sage' ||
    val === 'terracotta'
  );
}

function persistPreferences(
  reducedMotionOverride: boolean,
  soundEnabled: boolean,
  wallpaperTheme: WallpaperTheme,
  welcomeDismissed: boolean
): void {
  try {
    const serialized = JSON.stringify({
      reducedMotionOverride,
      soundEnabled,
      wallpaperTheme,
      welcomeDismissed
    });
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
  welcomeDismissed: false,
  hydratedFromStorage: false,

  toggleReducedMotion: () => {
    const next = !get().reducedMotionOverride;
    set({ reducedMotionOverride: next });
    persistPreferences(next, get().soundEnabled, get().wallpaperTheme, get().welcomeDismissed);
  },

  toggleSound: () => {
    const next = !get().soundEnabled;
    set({ soundEnabled: next });
    persistPreferences(get().reducedMotionOverride, next, get().wallpaperTheme, get().welcomeDismissed);
  },

  cycleWallpaper: () => {
    const curIdx = WALLPAPER_OPTIONS.findIndex((item) => item.id === get().wallpaperTheme);
    const next = WALLPAPER_OPTIONS[(curIdx + 1) % WALLPAPER_OPTIONS.length]?.id ?? 'horizon';
    set({ wallpaperTheme: next });
    persistPreferences(get().reducedMotionOverride, get().soundEnabled, next, get().welcomeDismissed);
  },

  setWallpaperTheme: (theme) => {
    set({ wallpaperTheme: theme });
    persistPreferences(get().reducedMotionOverride, get().soundEnabled, theme, get().welcomeDismissed);
  },

  resetWallpaperTheme: () => {
    set({ wallpaperTheme: 'horizon' });
    persistPreferences(get().reducedMotionOverride, get().soundEnabled, 'horizon', get().welcomeDismissed);
  },

  dismissWelcome: () => {
    set({ welcomeDismissed: true });
    persistPreferences(get().reducedMotionOverride, get().soundEnabled, get().wallpaperTheme, true);
  },

  reopenWelcome: () => {
    set({ welcomeDismissed: false });
    persistPreferences(get().reducedMotionOverride, get().soundEnabled, get().wallpaperTheme, false);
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
            welcomeDismissed: parsed.welcomeDismissed === true,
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
