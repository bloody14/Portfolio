import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import * as m from 'motion/react-m';
import type { AppDescriptor } from '../registry.ts';
import { clampWindowBounds, type WindowBounds, type WindowInstance } from '../store/useWindowStore.ts';
import { IntegrityBadge } from '../../components/ui/IntegrityBadge.tsx';

export interface WindowFrameProps {
  readonly instance: WindowInstance;
  readonly descriptor: AppDescriptor | undefined;
  readonly isActive: boolean;
  readonly workspaceWidth: number;
  readonly workspaceHeight: number;
  readonly onFocus: () => void;
  readonly onMinimize: () => void;
  readonly onMobileHome?: (() => void) | undefined;
  readonly onToggleMaximize: () => void;
  readonly onClose: () => void;
  readonly onUpdateBounds: (bounds: WindowBounds) => void;
  readonly children: ReactNode;
}

const DRAG_THRESHOLD_PX = 4;

export function WindowFrame({
  instance,
  descriptor,
  isActive,
  workspaceWidth,
  workspaceHeight,
  onFocus,
  onMinimize,
  onMobileHome,
  onToggleMaximize,
  onClose,
  onUpdateBounds,
  children
}: WindowFrameProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const titleId = `win-title-${instance.id}`;
  const isTerminal = instance.id === 'terminal';

  const dragSessionRef = useRef<{
    active: boolean;
    started: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originBounds: WindowBounds;
    currentBounds: WindowBounds;
  } | null>(null);

  const resizeSessionRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originBounds: WindowBounds;
    currentBounds: WindowBounds;
  } | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }
      if (dragSessionRef.current?.active) {
        const origin = dragSessionRef.current.originBounds;
        dragSessionRef.current = null;
        onUpdateBounds(origin);
      }
      if (resizeSessionRef.current?.active) {
        const origin = resizeSessionRef.current.originBounds;
        resizeSessionRef.current = null;
        onUpdateBounds(origin);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onUpdateBounds]);

  const handleTitlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    onFocus();
    if (event.button !== 0 || instance.mode === 'maximized') {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.closest('button') !== null) {
      return;
    }
    dragSessionRef.current = {
      active: true,
      started: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originBounds: instance.bounds,
      currentBounds: instance.bounds
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // jsdom does not implement setPointerCapture
    }
  };

  const handleTitlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    if (!session?.active || session.pointerId !== event.pointerId) {
      return;
    }
    const dx = event.clientX - session.startX;
    const dy = event.clientY - session.startY;
    if (!session.started && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) {
      return;
    }
    session.started = true;
    const nextBounds = clampWindowBounds(
      {
        ...session.originBounds,
        x: session.originBounds.x + dx,
        y: session.originBounds.y + dy
      },
      { width: workspaceWidth, height: workspaceHeight },
      instance.minWidth,
      instance.minHeight
    );
    session.currentBounds = nextBounds;
    if (outerRef.current !== null) {
      outerRef.current.style.transform = `translate3d(${Math.round(nextBounds.x)}px, ${Math.round(nextBounds.y)}px, 0)`;
    }
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>, revert: boolean) => {
    const session = dragSessionRef.current;
    if (!session?.active || session.pointerId !== event.pointerId) {
      return;
    }
    dragSessionRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // ignore
    }
    if (revert) {
      if (outerRef.current !== null) {
        outerRef.current.style.transform = `translate3d(${Math.round(session.originBounds.x)}px, ${Math.round(session.originBounds.y)}px, 0)`;
      }
      onUpdateBounds(session.originBounds);
      return;
    }
    if (session.started) {
      onUpdateBounds(session.currentBounds);
    }
  };

  const handleResizePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onFocus();
    if (event.button !== 0 || instance.mode === 'maximized') {
      return;
    }
    resizeSessionRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originBounds: instance.bounds,
      currentBounds: instance.bounds
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // jsdom fallback
    }
  };

  const handleResizePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const session = resizeSessionRef.current;
    if (!session?.active || session.pointerId !== event.pointerId) {
      return;
    }
    const dx = event.clientX - session.startX;
    const dy = event.clientY - session.startY;
    const nextBounds = clampWindowBounds(
      {
        ...session.originBounds,
        width: session.originBounds.width + dx,
        height: session.originBounds.height + dy
      },
      { width: workspaceWidth, height: workspaceHeight },
      instance.minWidth,
      instance.minHeight
    );
    session.currentBounds = nextBounds;
    if (outerRef.current !== null) {
      outerRef.current.style.width = `${Math.round(nextBounds.width)}px`;
      outerRef.current.style.height = `${Math.round(nextBounds.height)}px`;
    }
  };

  const finishResize = (event: ReactPointerEvent<HTMLButtonElement>, revert: boolean) => {
    const session = resizeSessionRef.current;
    if (!session?.active || session.pointerId !== event.pointerId) {
      return;
    }
    resizeSessionRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // ignore
    }
    if (revert) {
      if (outerRef.current !== null) {
        outerRef.current.style.width = `${Math.round(session.originBounds.width)}px`;
        outerRef.current.style.height = `${Math.round(session.originBounds.height)}px`;
      }
      onUpdateBounds(session.originBounds);
      return;
    }
    onUpdateBounds(session.currentBounds);
  };

  const mobileVisibilityClass =
    isActive && !instance.isMinimized ? 'os-window-mobile-active' : 'os-window-mobile-inactive';
  const minimizedDesktopClass = instance.isMinimized ? 'md:pointer-events-none md:hidden' : '';
  const windowLabel = descriptor?.label ?? instance.id;

  return (
    <div
      ref={outerRef}
      data-window-id={instance.id}
      data-window-active={isActive ? 'true' : 'false'}
      data-window-mode={instance.mode}
      aria-hidden={instance.isMinimized ? true : undefined}
      style={{
        transform: `translate3d(${Math.round(instance.bounds.x)}px, ${Math.round(instance.bounds.y)}px, 0)`,
        width: `${Math.round(instance.bounds.width)}px`,
        height: `${Math.round(instance.bounds.height)}px`,
        zIndex: instance.zIndex
      }}
      className={`absolute top-0 left-0 flex flex-col ${mobileVisibilityClass} ${minimizedDesktopClass}`}
    >
      <m.section
        initial={false}
        animate={{ opacity: instance.isMinimized ? 0 : 1, scale: instance.isMinimized ? 0.96 : 1 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        role="region"
        tabIndex={-1}
        aria-labelledby={titleId}
        data-tour-id={`window-${instance.id}`}
        onPointerDown={onFocus}
        style={{
          contain: 'layout paint',
          boxShadow: isActive ? 'var(--shadow-window-active)' : 'var(--shadow-window-idle)'
        }}
        className="relative flex min-h-0 h-full w-full flex-col overflow-hidden rounded-[var(--radius-window)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)]"
      >
        <div
          onPointerDown={handleTitlePointerDown}
          onPointerMove={handleTitlePointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          onDoubleClick={(e) => {
            const target = e.target as HTMLElement | null;
            if (target?.closest('button') === null) {
              onToggleMaximize();
            }
          }}
          style={{ touchAction: 'none' }}
          className={`grid h-[var(--titlebar-height)] shrink-0 cursor-grab select-none grid-cols-[auto_1fr_auto] items-center gap-2 border-b border-[var(--color-border-strong)] px-3 active:cursor-grabbing ${
            isActive ? 'bg-[#EFE8D8]' : 'bg-[#E5DEC9]'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onMobileHome ?? onMinimize}
              aria-label="Back to Mobile Home"
              className="inline-flex min-h-[32px] items-center rounded-[5px] border border-[#2B2723]/55 bg-[var(--color-surface-paper)] px-2 font-mono text-xs font-bold text-[var(--color-ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)] md:hidden"
            >
              ← Home
            </button>
            <div className="group hidden md:flex items-center gap-1.5">
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${windowLabel}`}
                title={`Close ${windowLabel}`}
                className="inline-flex h-7 w-7 lg:h-5 lg:w-5 items-center justify-center rounded-full border border-[#2B2723]/75 bg-[#E06C5A] text-[10px] font-bold text-[#1D1E1C] transition-transform motion-safe:hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
              >
                <span aria-hidden="true" className="opacity-85 transition-opacity lg:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                  ×
                </span>
              </button>
              <button
                type="button"
                onClick={onMinimize}
                aria-label={`Minimize ${windowLabel}`}
                title={`Minimize ${windowLabel}`}
                className="inline-flex h-7 w-7 lg:h-5 lg:w-5 items-center justify-center rounded-full border border-[#2B2723]/75 bg-[#E6B85C] text-[10px] font-bold text-[#1D1E1C] transition-transform motion-safe:hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
              >
                <span aria-hidden="true" className="opacity-85 transition-opacity lg:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                  −
                </span>
              </button>
              <button
                type="button"
                onClick={onToggleMaximize}
                aria-label={`${instance.mode === 'maximized' ? 'Restore' : 'Maximize'} ${windowLabel}`}
                title={instance.mode === 'maximized' ? 'Restore window' : 'Maximize window'}
                className="inline-flex h-7 w-7 lg:h-5 lg:w-5 items-center justify-center rounded-full border border-[#2B2723]/75 bg-[#6EA379] text-[10px] font-bold text-[#1D1E1C] transition-transform motion-safe:hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
              >
                <span aria-hidden="true" className="opacity-85 transition-opacity lg:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                  +
                </span>
              </button>
            </div>
          </div>

          <h2
            id={titleId}
            className="min-w-0 truncate text-center font-sans text-xs font-bold tracking-tight text-[var(--color-ink-primary)] sm:text-sm"
          >
            {instance.title}
          </h2>

          <div className="flex items-center justify-end gap-1.5">
            {descriptor?.integrityTier ? (
              <span className="hidden sm:inline-flex">
                <IntegrityBadge tier={descriptor.integrityTier} />
              </span>
            ) : (
              <span className="hidden md:inline-block w-8" aria-hidden="true" />
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${windowLabel} sheet`}
              className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-[5px] border border-[#2B2723]/55 bg-[var(--color-surface-paper)] font-mono text-xs font-bold text-[var(--color-ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)] md:hidden"
            >
              ×
            </button>
          </div>
        </div>

        <div
          style={{ touchAction: 'pan-y' }}
          className={`min-h-0 flex-1 overflow-y-auto ${
            isTerminal
              ? 'os-terminal-scrollbar bg-[var(--color-terminal-bg)] p-0'
              : 'os-scrollbar bg-[var(--color-surface-paper)] p-0'
          }`}
        >
          {children}
        </div>

        {instance.mode !== 'maximized' ? (
          <button
            type="button"
            aria-label={`Resize ${windowLabel} window`}
            onPointerDown={handleResizePointerDown}
            onPointerMove={handleResizePointerMove}
            onPointerUp={(e) => finishResize(e, false)}
            onPointerCancel={(e) => finishResize(e, true)}
            onKeyDown={(e) => {
              const step = 24;
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                onUpdateBounds({ ...instance.bounds, width: instance.bounds.width + step });
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                onUpdateBounds({ ...instance.bounds, width: Math.max(instance.minWidth, instance.bounds.width - step) });
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                onUpdateBounds({ ...instance.bounds, height: instance.bounds.height + step });
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                onUpdateBounds({ ...instance.bounds, height: Math.max(instance.minHeight, instance.bounds.height - step) });
              }
            }}
            style={{ touchAction: 'none' }}
            className={`hidden lg:flex absolute right-0.5 bottom-0.5 h-4 w-4 cursor-nwse-resize items-end justify-end p-0.5 focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)] ${
              isTerminal ? 'text-[#9CA3AF] hover:text-white' : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]'
            }`}
          >
            <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" className="h-3 w-3">
              <path d="M10.5 3.5L3.5 10.5M10.5 7.5L7.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        ) : null}
      </m.section>
    </div>
  );
}
