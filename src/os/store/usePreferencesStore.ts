import { create } from 'zustand';
import { safeJsonParse } from '../../lib/safeJsonParse.ts';

const STORAGE_KEY = 'pdos.prefs.v1';
const MAX_STORAGE_BYTES = 2048;

export interface PreferencesState {
  readonly reducedMotionOverride: boolean;
  readonly soundEnabled: boolean;
  readonly hydratedFromStorage: boolean;
  readonly toggleReducedMotion: () => void;
  readonly toggleSound: () => void;
  readonly hydratePreferences: () => void;
}

function isBooleanRecord(value: unknown): value is { reducedMotionOverride?: boolean; soundEnabled?: boolean } {
  return typeof value === 'object' && value !== null;
}

function persistPreferences(reducedMotionOverride: boolean, soundEnabled: boolean): void {
  try {
    const serialized = JSON.stringify({ reducedMotionOverride, soundEnabled });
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
  hydratedFromStorage: false,
  toggleReducedMotion: () => {
    const next = !get().reducedMotionOverride;
    set({ reducedMotionOverride: next });
    persistPreferences(next, get().soundEnabled);
  },
  toggleSound: () => {
    const next = !get().soundEnabled;
    set({ soundEnabled: next });
    persistPreferences(get().reducedMotionOverride, next);
  },
  hydratePreferences: () => {
    if (get().hydratedFromStorage) {
      return;
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw !== null && raw.length <= MAX_STORAGE_BYTES) {
        const parsed = safeJsonParse(raw, MAX_STORAGE_BYTES, 4);
        if (isBooleanRecord(parsed)) {
          set({
            reducedMotionOverride: parsed.reducedMotionOverride === true,
            soundEnabled: parsed.soundEnabled === true,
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
