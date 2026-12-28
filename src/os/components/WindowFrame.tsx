import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import * as m from 'motion/react-m';
import type { AppDescriptor } from '../registry.ts';
import { clampWindowBounds, type WindowBounds, type WindowInstance } from '../store/useWindowStore.ts';
import { IntegrityBadge } from '../../components/ui/IntegrityBadge.tsx';
import { AppGlyphIcon } from '../../components/icons/OsIcons.tsx';

export interface WindowFrameProps {
  readonly instance: WindowInstance;
  readonly descriptor: AppDescriptor | undefined;
  readonly isActive: boolean;
  readonly workspaceWidth: number;
  readonly workspaceHeight: number;
  readonly onFocus: () => void;
  readonly onMinimize: () => void;
  readonly onToggleMaximize: () => void;
  readonly onClose: () => void;
  readonly onUpdateBounds: (bounds: WindowBounds) => void;
  readonly children: ReactNode;
}

const DRAG_THRESHOLD_PX = 4;

function getTitleBarClass(appId: string, isActive: boolean): string {
  if (!isActive) {
    return 'bg-[var(--color-surface-beige)] text-[var(--color-ink-primary)]';
  }
  switch (appId) {
    case 'projects':
    case 'resume':
      return 'bg-[var(--color-ochre-folder)] text-[var(--color-ink-primary)]';
    case 'terminal':
    case 'rag-lab':
    case 'agent-mcp-studio':
    case 'llm-studio':
      return 'bg-[var(--color-sage-tint)] text-[var(--color-ink-primary)]';
    default:
      return 'bg-[var(--color-teal-bar)] text-[var(--color-ink-primary)]';
  }
}

export function WindowFrame({
  instance,
  descriptor,
  isActive,
  workspaceWidth,
  workspaceHeight,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  onUpdateBounds,
  children
}: WindowFrameProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const titleId = `win-title-${instance.id}`;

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
      // ignore if already released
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

  const mobileVisibilityClass = isActive && !instance.isMinimized
    ? 'os-window-mobile-active'
    : 'os-window-mobile-inactive';

  const minimizedDesktopClass = instance.isMinimized ? 'md:pointer-events-none md:hidden' : '';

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
        aria-labelledby={titleId}
        onPointerDown={onFocus}
        className={`relative flex h-full w-full flex-col overflow-hidden rounded-[var(--radius-window)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] ${
          isActive ? 'shadow-[var(--shadow-hard-md)]' : 'shadow-[var(--shadow-hard-inactive)]'
        }`}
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
          className={`flex h-[var(--titlebar-height)] shrink-0 cursor-grab select-none items-center justify-between gap-2 border-b-2 border-[var(--color-border-strong)] px-2.5 active:cursor-grabbing ${getTitleBarClass(
            instance.id,
            isActive
          )}`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <AppGlyphIcon appId={instance.id} className="h-5 w-5 shrink-0" />
            <h2 id={titleId} className="truncate font-mono text-xs font-semibold sm:text-sm">
              {instance.title}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onMinimize}
              aria-label={`Minimize ${descriptor?.label ?? instance.id}`}
              title="Minimize window"
              className="inline-flex h-9 w-9 lg:h-7 lg:w-7 items-center justify-center rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] font-mono text-sm font-bold text-[var(--color-ink-primary)] transition-transform hover:bg-[var(--color-surface-beige)] active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
            >
              <span aria-hidden="true">_</span>
            </button>
            <button
              type="button"
              onClick={onToggleMaximize}
              aria-label={`${instance.mode === 'maximized' ? 'Restore' : 'Maximize'} ${descriptor?.label ?? instance.id}`}
              title={instance.mode === 'maximized' ? 'Restore window' : 'Maximize window'}
              className="hidden md:inline-flex h-9 w-9 lg:h-7 lg:w-7 items-center justify-center rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] font-mono text-xs font-bold text-[var(--color-ink-primary)] transition-transform hover:bg-[var(--color-surface-beige)] active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
            >
              <span aria-hidden="true">{instance.mode === 'maximized' ? '❐' : '□'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${descriptor?.label ?? instance.id}`}
              title="Close window"
              className="inline-flex h-9 w-9 lg:h-7 lg:w-7 items-center justify-center rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] font-mono text-sm font-bold text-[var(--color-ink-primary)] transition-colors hover:bg-[var(--color-terracotta)] hover:text-[var(--color-ink-inverse)] active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ink-primary)]"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
        </div>

        {descriptor?.integrityTier ? (
          <div className="flex min-h-[28px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] px-3 py-1">
            <IntegrityBadge tier={descriptor.integrityTier} />
            <span className="font-mono text-xs text-[var(--color-ink-primary)]">
              Simulated client environment — no remote execution
            </span>
          </div>
        ) : null}

        <div
          style={{ touchAction: 'pan-y' }}
          className="os-scrollbar flex-1 overflow-y-auto bg-[var(--color-surface-paper)] p-4 sm:p-5"
        >
          {children}
        </div>

        {instance.mode !== 'maximized' ? (
          <button
            type="button"
            aria-label={`Resize ${descriptor?.label ?? instance.id} window`}
            onPointerDown={handleResizePointerDown}
            onPointerMove={handleResizePointerMove}
            onPointerUp={(e) => finishResize(e, false)}
            onPointerCancel={(e) => finishResize(e, true)}
            style={{ touchAction: 'none' }}
            className="hidden lg:flex absolute right-0.5 bottom-0.5 h-4 w-4 cursor-nwse-resize items-end justify-end p-0.5 text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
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
