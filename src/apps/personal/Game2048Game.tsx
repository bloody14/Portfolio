import { useCallback, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import {
  createInitialBoard2048,
  createNewBoard2048,
  hasValidMoves2048,
  hasWon2048,
  slideBoard2048,
  spawnTile2048,
  type Board2048,
  type Direction2048
} from './game2048Logic.ts';

const BEST_SCORE_KEY = 'pdos.2048.best.v1';

interface HistorySnapshot {
  readonly board: Board2048;
  readonly score: number;
}

function readStoredBestScore(): number {
  if (typeof window === 'undefined') {
    return 0;
  }
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    if (raw === null) {
      return 0;
    }
    const trimmed = raw.trim();
    if (trimmed.length === 0 || trimmed.length > 16 || !/^\d+$/.test(trimmed)) {
      return 0;
    }
    const parsed = Number.parseInt(trimmed, 10);
    if (!Number.isSafeInteger(parsed) || parsed < 0) {
      return 0;
    }
    return Math.min(10_000_000, parsed);
  } catch {
    return 0;
  }
}

function writeStoredBestScore(value: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(Math.max(0, Math.round(value))));
  } catch {
    // Graceful no-op when storage unavailable
  }
}

function getTileClasses(value: number): string {
  if (value === 0) {
    return 'bg-[#E5DEC9]/65 text-transparent border-[#C9BFAB]';
  }
  if (value <= 4) {
    return 'bg-[#FAF6ED] text-[#1D1E1C] border-[#2B2723]';
  }
  if (value <= 16) {
    return 'bg-[#F7E8C4] text-[#1D1E1C] border-[#2B2723]';
  }
  if (value <= 64) {
    return 'bg-[#E6B85C] text-[#1D1E1C] border-[#2B2723]';
  }
  if (value <= 256) {
    return 'bg-[#D8ECEB] text-[#1D1E1C] border-[#2B2723]';
  }
  if (value <= 1024) {
    return 'bg-[#1F6E75] text-[#FFFDF7] border-[#2B2723]';
  }
  return 'bg-[#943425] text-[#FFFDF7] border-[#2B2723]';
}

export function Game2048Game() {
  const [board, setBoard] = useState<Board2048>(createInitialBoard2048);
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(readStoredBestScore);
  const [undoStack, setUndoStack] = useState<readonly HistorySnapshot[]>([]);
  const [acknowledgedWin, setAcknowledgedWin] = useState<boolean>(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const won = hasWon2048(board);
  const gameOver = !hasValidMoves2048(board);

  const performMove = useCallback(
    (direction: Direction2048) => {
      if (gameOver) {
        return;
      }
      const slid = slideBoard2048(board, direction);
      if (!slid.moved) {
        return;
      }
      const withSpawn = spawnTile2048(slid.board);
      const nextScore = score + slid.scoreDelta;
      const nextBest = Math.max(bestScore, nextScore);

      setUndoStack((prev) => [...prev.slice(-19), { board, score }]);
      setBoard(withSpawn);
      setScore(nextScore);
      if (nextBest > bestScore) {
        setBestScore(nextBest);
        writeStoredBestScore(nextBest);
      }
    },
    [bestScore, board, gameOver, score]
  );

  const handleNewGame = useCallback(() => {
    setBoard(createNewBoard2048());
    setScore(0);
    setUndoStack([]);
    setAcknowledgedWin(false);
  }, []);

  const handleRestart = useCallback(() => {
    setBoard(createInitialBoard2048());
    setScore(0);
    setUndoStack([]);
    setAcknowledgedWin(false);
  }, []);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) {
      return;
    }
    const prev = undoStack[undoStack.length - 1]!;
    setBoard(prev.board);
    setScore(prev.score);
    setUndoStack((stack) => stack.slice(0, -1));
  }, [undoStack]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const key = event.key.toLowerCase();
    if (key === 'arrowup' || key === 'w') {
      event.preventDefault();
      performMove('UP');
    } else if (key === 'arrowdown' || key === 's') {
      event.preventDefault();
      performMove('DOWN');
    } else if (key === 'arrowleft' || key === 'a') {
      event.preventDefault();
      performMove('LEFT');
    } else if (key === 'arrowright' || key === 'd') {
      event.preventDefault();
      performMove('RIGHT');
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (touch !== undefined) {
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = event.changedTouches[0];
    if (start === null || touch === undefined) {
      return;
    }
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const threshold = 24;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) {
      return;
    }
    if (Math.abs(dx) >= Math.abs(dy)) {
      performMove(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      performMove(dy > 0 ? 'DOWN' : 'UP');
    }
  };

  return (
    <div
      onKeyDown={handleKeyDown}
      aria-label="2048 game workspace — focus the board and use arrow keys or touch swipe controls"
      className="space-y-3 rounded-[var(--radius-control)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-2">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs font-bold text-[var(--color-ink-primary)]">
          <span>Score: {score}</span>
          <span>Best: {bestScore}</span>
          <span
            role="status"
            className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 text-[11px]"
          >
            {gameOver ? 'Game Over' : won ? '2048 Won!' : 'Playing'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-ink-primary)] disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
          >
            Restart
          </button>
          <button
            type="button"
            onClick={handleNewGame}
            className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
          >
            New Game
          </button>
        </div>
      </div>

      {won && !acknowledgedWin ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-sage-tint)] px-3 py-2 text-xs font-bold text-[var(--color-ink-primary)]"
        >
          <span>You reached 2048! Keep playing for a higher score or start a New Game.</span>
          <button
            type="button"
            onClick={() => setAcknowledgedWin(true)}
            className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-mono text-xs"
          >
            Continue
          </button>
        </div>
      ) : null}

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <div
          role="grid"
          tabIndex={0}
          aria-label="2048 4x4 board"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          style={{ touchAction: 'none' }}
          className="grid w-full max-w-[260px] shrink-0 grid-cols-4 gap-2 rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[#D9D0BE] p-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)]"
        >
          {board.map((row, rIdx) => (
            <div key={`row-${rIdx}`} role="row" className="contents">
              {row.map((cell, cIdx) => (
                <div
                  key={`cell-${rIdx}-${cIdx}`}
                  role="gridcell"
                  aria-label={cell > 0 ? `Row ${rIdx + 1} Col ${cIdx + 1}: ${cell}` : `Row ${rIdx + 1} Col ${cIdx + 1}: empty`}
                  className={`flex aspect-square items-center justify-center rounded-[5px] border-[1.5px] font-mono text-sm font-bold shadow-[1px_1px_0px_rgba(43,39,35,0.2)] transition-colors ${getTileClasses(cell)}`}
                >
                  {cell > 0 ? cell : ''}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="space-y-3 text-xs text-[var(--color-ink-primary)]">
          <p className="leading-relaxed">
            <strong>How to play 2048:</strong> Focus this game or swipe on mobile to slide matching numbers together until
            you create a <strong>2048</strong> tile. Invalid moves stay locked without changing your score.
          </p>

          <div aria-label="2048 direction controls" className="inline-grid grid-cols-3 gap-1.5">
            <span />
            <button
              type="button"
              aria-label="Slide 2048 Up"
              onClick={() => performMove('UP')}
              className="flex h-10 w-10 items-center justify-center rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-sm font-bold shadow-[1px_1px_0px_#2B2723]"
            >
              ↑
            </button>
            <span />
            <button
              type="button"
              aria-label="Slide 2048 Left"
              onClick={() => performMove('LEFT')}
              className="flex h-10 w-10 items-center justify-center rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-sm font-bold shadow-[1px_1px_0px_#2B2723]"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Slide 2048 Down"
              onClick={() => performMove('DOWN')}
              className="flex h-10 w-10 items-center justify-center rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-sm font-bold shadow-[1px_1px_0px_#2B2723]"
            >
              ↓
            </button>
            <button
              type="button"
              aria-label="Slide 2048 Right"
              onClick={() => performMove('RIGHT')}
              className="flex h-10 w-10 items-center justify-center rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-sm font-bold shadow-[1px_1px_0px_#2B2723]"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
