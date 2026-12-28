import { useRef, useState } from 'react';
import {
  WALLPAPER_OPTIONS,
  type WallpaperTheme
} from '../store/usePreferencesStore.ts';
import { useModalA11y } from './useModalA11y.ts';

export interface SettingsModalProps {
  readonly isOpen: boolean;
  readonly currentWallpaper: WallpaperTheme;
  readonly reducedMotionOverride: boolean;
  readonly onClose: () => void;
  readonly onApplyWallpaper: (theme: WallpaperTheme) => void;
  readonly onResetWallpaper: () => void;
  readonly onToggleReducedMotion: () => void;
  readonly onResetOnboarding?: (() => void) | undefined;
}

export function SettingsModal({
  isOpen,
  currentWallpaper,
  reducedMotionOverride,
  onClose,
  onApplyWallpaper,
  onResetWallpaper,
  onToggleReducedMotion,
  onResetOnboarding
}: SettingsModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <SettingsDialog
      currentWallpaper={currentWallpaper}
      reducedMotionOverride={reducedMotionOverride}
      onClose={onClose}
      onApplyWallpaper={onApplyWallpaper}
      onResetWallpaper={onResetWallpaper}
      onToggleReducedMotion={onToggleReducedMotion}
      onResetOnboarding={onResetOnboarding}
    />
  );
}

function SettingsDialog({
  currentWallpaper,
  reducedMotionOverride,
  onClose,
  onApplyWallpaper,
  onResetWallpaper,
  onToggleReducedMotion,
  onResetOnboarding
}: Omit<SettingsModalProps, 'isOpen'>) {
  const [draftWallpaper, setDraftWallpaper] = useState<WallpaperTheme>(currentWallpaper);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useModalA11y(true, dialogRef, onClose);

  const previewMeta = WALLPAPER_OPTIONS.find((item) => item.id === draftWallpaper) ?? WALLPAPER_OPTIONS[0];

  return (
    <div
      className="fixed inset-0 z-[900] flex items-center justify-center bg-black/35 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        className="w-full max-w-lg overflow-hidden rounded-[var(--radius-window)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] shadow-[var(--shadow-hard-md)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border-strong)] bg-[#EFE8D8] px-3.5 py-2.5">
          <h2 id="settings-modal-title" className="font-sans text-sm font-bold text-[var(--color-ink-primary)]">
            Desktop Settings & Wallpapers
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] hover:bg-[var(--color-terracotta)] hover:text-[var(--color-ink-inverse)]"
          >
            ×
          </button>
        </div>

        <div className="os-scrollbar max-h-[75dvh] space-y-4 overflow-y-auto p-4">
          <section aria-label="Wallpaper Preview" className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--color-teal-primary)]">
                Preview: {previewMeta?.label}
              </p>
              <span className="font-mono text-[11px] text-[var(--color-ink-secondary)]">
                Active: {WALLPAPER_OPTIONS.find((w) => w.id === currentWallpaper)?.label}
              </span>
            </div>

            <div
              style={{ background: previewMeta?.swatchGradient }}
              className="relative flex h-24 w-full items-end justify-between overflow-hidden rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] p-3"
            >
              <span className="rounded-[4px] border border-[#2B2723]/30 bg-[#FAF6ED]/90 px-2 py-0.5 font-sans text-xs font-bold text-[#1D1E1C]">
                {previewMeta?.description}
              </span>
            </div>
          </section>

          <section aria-label="Select Wallpaper Theme" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {WALLPAPER_OPTIONS.map((opt) => {
              const isSelected = draftWallpaper === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDraftWallpaper(opt.id)}
                  aria-pressed={isSelected}
                  className={`flex items-center gap-2.5 rounded-[var(--radius-control)] border-[1.5px] p-2 text-left transition-colors ${
                    isSelected
                      ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] shadow-[var(--shadow-hard-sm)]'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/60 hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    style={{ background: opt.swatchGradient }}
                    className="h-9 w-11 shrink-0 rounded-[4px] border border-[var(--color-border-strong)]"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-sans text-xs font-bold text-[var(--color-ink-primary)]">
                      {opt.label}
                    </span>
                    <span className="block truncate text-[11px] text-[var(--color-ink-secondary)]">
                      {opt.id === currentWallpaper ? 'Applied' : 'Click to preview'}
                    </span>
                  </span>
                </button>
              );
            })}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleReducedMotion}
                aria-pressed={reducedMotionOverride}
                className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--color-ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
              >
                Reduce Motion: {reducedMotionOverride ? 'On' : 'Auto'}
              </button>
              {onResetOnboarding !== undefined ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onResetOnboarding();
                  }}
                  className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--color-ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
                >
                  Restart Walkthrough Tour
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraftWallpaper('horizon');
                  onResetWallpaper();
                }}
                className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--color-ink-primary)]"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyWallpaper(draftWallpaper);
                  onClose();
                }}
                className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3.5 py-1.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]"
              >
                Apply Wallpaper
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
