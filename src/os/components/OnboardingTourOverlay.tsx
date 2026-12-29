import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_TOUR_STEPS, type TourStepDescriptor } from '../../data/verified/tourSteps.ts';
import type { AppId } from '../../data/verified/types.ts';

export type OnboardingPhase = 'idle' | 'welcome' | 'touring';

interface HighlightRect {
  readonly top: number;
  readonly left: number;
  readonly width: number;
  readonly height: number;
}

export interface OnboardingTourOverlayProps {
  readonly phase: OnboardingPhase;
  readonly stepIndex: number;
  readonly onStartExploring: () => void;
  readonly onStartTour: () => void;
  readonly onSkipTour: () => void;
  readonly onChangeStep: (nextIndex: number) => void;
  readonly onFinishTour: () => void;
  readonly onNavigateForStep: (step: TourStepDescriptor) => void;
  readonly onFocusApp?: (appId: AppId) => void;
}

export function OnboardingTourOverlay({
  phase,
  stepIndex,
  onStartExploring,
  onStartTour,
  onSkipTour,
  onChangeStep,
  onFinishTour,
  onNavigateForStep
}: OnboardingTourOverlayProps) {
  const [highlightRect, setHighlightRect] = useState<HighlightRect | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const lastDispatchedStepRef = useRef<number>(-1);

  const totalSteps = PORTFOLIO_TOUR_STEPS.length;
  const activeStep = PORTFOLIO_TOUR_STEPS[Math.max(0, Math.min(totalSteps - 1, stepIndex))]!;

  useEffect(() => {
    if (phase !== 'touring') {
      lastDispatchedStepRef.current = -1;
      return;
    }
    if (lastDispatchedStepRef.current !== stepIndex) {
      lastDispatchedStepRef.current = stepIndex;
      onNavigateForStep(activeStep);
    }
  }, [activeStep, onNavigateForStep, phase, stepIndex]);

  useEffect(() => {
    if (phase !== 'touring') {
      return;
    }

    const measureTarget = () => {
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      const preferredId = isMobile ? activeStep.mobileTargetId : activeStep.desktopTargetId;
      const candidate =
        document.querySelector<HTMLElement>(`[data-tour-id="${preferredId}"]`) ??
        document.querySelector<HTMLElement>(`[data-tour-id="${activeStep.desktopTargetId}"]`);

      if (candidate === null) {
        setHighlightRect(null);
        return;
      }

      const rect = candidate.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        setHighlightRect(null);
        return;
      }

      candidate.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      const fresh = candidate.getBoundingClientRect();
      setHighlightRect({
        top: Math.max(4, fresh.top - 4),
        left: Math.max(4, fresh.left - 4),
        width: Math.min(window.innerWidth - 8, fresh.width + 8),
        height: Math.min(window.innerHeight - 8, fresh.height + 8)
      });
    };

    const timer = window.setTimeout(measureTarget, 80);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
      setHighlightRect(null);
    };
  }, [activeStep, phase]);

  useEffect(() => {
    if (phase !== 'touring') {
      return;
    }
    const focusTimer = window.setTimeout(() => {
      const nextBtn = cardRef.current?.querySelector<HTMLElement>('[data-tour-action="next-step"]');
      nextBtn?.focus();
    }, 20);
    return () => window.clearTimeout(focusTimer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'idle') {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (phase === 'welcome') {
          onSkipTour();
        } else {
          onFinishTour();
        }
        return;
      }
      if (phase === 'touring') {
        const target = event.target;
        if (
          target instanceof HTMLElement &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable ||
            target.closest('[role="grid"]') !== null)
        ) {
          return;
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          if (stepIndex < totalSteps - 1) {
            onChangeStep(stepIndex + 1);
          } else {
            onFinishTour();
          }
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          if (stepIndex > 0) {
            onChangeStep(stepIndex - 1);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onChangeStep, onFinishTour, onSkipTour, phase, stepIndex, totalSteps]);

  if (phase === 'idle') {
    return null;
  }

  if (phase === 'welcome') {
    return (
      <aside
        ref={cardRef}
        role="region"
        aria-label="Desktop First-Visit Welcome"
        className="fixed inset-x-3 bottom-16 z-[860] mx-auto flex max-w-md flex-col gap-2.5 rounded-[var(--radius-window)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)]/98 p-4 shadow-[var(--shadow-hard-md)] md:inset-x-auto md:bottom-20 md:left-6"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--color-teal-primary)]">
              First-Visit Guide
            </p>
            <h2 className="mt-0.5 text-base font-bold text-[var(--color-ink-primary)] sm:text-lg">
              Welcome to my Developer OS
            </h2>
          </div>
          <button
            type="button"
            onClick={onSkipTour}
            aria-label="Dismiss welcome toast"
            className="shrink-0 rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] hover:bg-[var(--color-terracotta)] hover:text-[var(--color-ink-inverse)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
          >
            ×
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[var(--color-ink-primary)]">
          This is an interactive portfolio. Explore my engineering projects, AI labs, technical demonstrations, resume,
          and personal interests.
        </p>

        <div className="flex flex-wrap gap-2 pt-0.5">
          <button
            type="button"
            data-tour-action="start-tour"
            onClick={onStartTour}
            className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723] hover:bg-[var(--color-ochre-tint)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
          >
            Take a Quick Tour
          </button>
          <button
            type="button"
            onClick={onStartExploring}
            className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] hover:bg-[var(--color-teal-tint)]/80 focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
          >
            Start Exploring
          </button>
          <button
            type="button"
            onClick={onSkipTour}
            className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
          >
            Skip Tour
          </button>
        </div>
      </aside>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[860]">
      {highlightRect !== null ? (
        <div
          aria-hidden="true"
          style={{
            top: `${Math.round(highlightRect.top)}px`,
            left: `${Math.round(highlightRect.left)}px`,
            width: `${Math.round(highlightRect.width)}px`,
            height: `${Math.round(highlightRect.height)}px`
          }}
          className="pointer-events-none fixed rounded-[10px] border-[3px] border-[var(--color-ochre-folder)] shadow-[0_0_0_9999px_rgba(20,24,28,0.34)] transition-all duration-150"
        />
      ) : (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-black/30" />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby="onboarding-tour-title"
        className="pointer-events-auto fixed inset-x-3 bottom-16 mx-auto flex max-w-md flex-col gap-3 rounded-[var(--radius-window)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-4 shadow-[var(--shadow-hard-md)] md:right-6 md:bottom-20 md:left-auto"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--color-ink-primary)]">
            Step {stepIndex + 1} of {totalSteps}
          </span>
          <button
            type="button"
            onClick={onSkipTour}
            className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-terracotta)] hover:text-[var(--color-ink-inverse)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
          >
            Skip
          </button>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]">
          <div
            aria-hidden="true"
            style={{ width: `${Math.round(((stepIndex + 1) / totalSteps) * 100)}%` }}
            className="h-full bg-[var(--color-teal-bar)] transition-all duration-150"
          />
        </div>

        <div>
          <h2 id="onboarding-tour-title" className="text-base font-bold text-[var(--color-ink-primary)] sm:text-lg">
            {activeStep.title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink-primary)]">{activeStep.description}</p>
          {activeStep.simulationNote ? (
            <p className="mt-1.5 rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-teal-tint)]/45 px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-teal-primary)]">
              Note: {activeStep.simulationNote}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-2.5">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => onChangeStep(Math.max(0, stepIndex - 1))}
            className="min-h-[36px] rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
          >
            ← Previous
          </button>

          {stepIndex < totalSteps - 1 ? (
            <button
              type="button"
              data-tour-action="next-step"
              onClick={() => onChangeStep(stepIndex + 1)}
              className="min-h-[36px] rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-3.5 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
            >
              Next →
            </button>
          ) : (
            <button
              type="button"
              data-tour-action="next-step"
              onClick={onFinishTour}
              className="min-h-[36px] rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-sage-tint)] px-3.5 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
            >
              Finish Tour ✓
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
