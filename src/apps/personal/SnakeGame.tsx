import { useCallback, useEffect, useReducer, type KeyboardEvent } from 'react';

interface Point {
  readonly x: number;
  readonly y: number;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type GameStatus = 'idle' | 'running' | 'over';

const GRID_SIZE = 12;
const INITIAL_SNAKE: readonly Point[] = [
  { x: 5, y: 6 },
  { x: 4, y: 6 },
  { x: 3, y: 6 }
];

function spawnFood(snake: readonly Point[]): Point {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const candidates: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!occupied.has(`${x},${y}`)) {
        candidates.push({ x, y });
      }
    }
  }
  if (candidates.length === 0) {
    return { x: 0, y: 0 };
  }
  return candidates[Math.floor(Math.random() * candidates.length)]!;
}

function isOpposite(a: Direction, b: Direction): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

interface SnakeState {
  readonly snake: readonly Point[];
  readonly food: Point;
  readonly queuedDir: Direction;
  readonly committedDir: Direction;
  readonly status: GameStatus;
  readonly score: number;
  readonly bestScore: number;
}

type SnakeAction =
  | { readonly type: 'SET_DIR'; readonly dir: Direction }
  | { readonly type: 'TICK' }
  | { readonly type: 'RESTART' };

function snakeReducer(state: SnakeState, action: SnakeAction): SnakeState {
  if (action.type === 'RESTART') {
    return {
      snake: INITIAL_SNAKE,
      food: { x: 8, y: 6 },
      queuedDir: 'RIGHT',
      committedDir: 'RIGHT',
      status: 'running',
      score: 0,
      bestScore: state.bestScore
    };
  }

  if (action.type === 'SET_DIR') {
    // Compare against last tick-committed direction so rapid two-key turns cannot U-turn into neck
    const nextDir = isOpposite(state.committedDir, action.dir) ? state.queuedDir : action.dir;
    return {
      ...state,
      queuedDir: nextDir,
      status: state.status === 'idle' ? 'running' : state.status
    };
  }

  if (state.status !== 'running') {
    return state;
  }

  const activeDir = isOpposite(state.committedDir, state.queuedDir) ? state.committedDir : state.queuedDir;
  const head = state.snake[0];
  if (head === undefined) {
    return state;
  }

  const nextHead: Point =
    activeDir === 'UP'
      ? { x: head.x, y: head.y - 1 }
      : activeDir === 'DOWN'
        ? { x: head.x, y: head.y + 1 }
        : activeDir === 'LEFT'
          ? { x: head.x - 1, y: head.y }
          : { x: head.x + 1, y: head.y };

  const hitWall = nextHead.x < 0 || nextHead.x >= GRID_SIZE || nextHead.y < 0 || nextHead.y >= GRID_SIZE;
  const ateFood = nextHead.x === state.food.x && nextHead.y === state.food.y;
  const bodyToCheck = ateFood ? state.snake : state.snake.slice(0, -1);
  const hitSelf = bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y);

  if (hitWall || hitSelf) {
    return {
      ...state,
      committedDir: activeDir,
      status: 'over'
    };
  }

  const grown = ateFood ? [nextHead, ...state.snake] : [nextHead, ...state.snake.slice(0, -1)];
  const nextScore = ateFood ? state.score + 1 : state.score;
  return {
    snake: grown,
    food: ateFood ? spawnFood(grown) : state.food,
    queuedDir: activeDir,
    committedDir: activeDir,
    status: 'running',
    score: nextScore,
    bestScore: Math.max(state.bestScore, nextScore)
  };
}

export function SnakeGame() {
  const [state, dispatch] = useReducer(snakeReducer, {
    snake: INITIAL_SNAKE,
    food: { x: 8, y: 6 },
    queuedDir: 'RIGHT',
    committedDir: 'RIGHT',
    status: 'idle',
    score: 0,
    bestScore: 0
  });

  const changeDirection = useCallback((dir: Direction) => {
    dispatch({ type: 'SET_DIR', dir });
  }, []);

  const restartGame = useCallback(() => {
    dispatch({ type: 'RESTART' });
  }, []);

  useEffect(() => {
    if (state.status !== 'running') {
      return;
    }
    const timer = window.setInterval(() => dispatch({ type: 'TICK' }), 180);
    return () => window.clearInterval(timer);
  }, [state.status]);

  const handleBoardKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const key = event.key.toLowerCase();
    if (key === 'arrowup' || key === 'w') {
      event.preventDefault();
      changeDirection('UP');
    } else if (key === 'arrowdown' || key === 's') {
      event.preventDefault();
      changeDirection('DOWN');
    } else if (key === 'arrowleft' || key === 'a') {
      event.preventDefault();
      changeDirection('LEFT');
    } else if (key === 'arrowright' || key === 'd') {
      event.preventDefault();
      changeDirection('RIGHT');
    }
  };

  const snakeSet = new Set(state.snake.map((p) => `${p.x},${p.y}`));
  const headKey = state.snake[0] !== undefined ? `${state.snake[0].x},${state.snake[0].y}` : '';

  return (
    <div
      tabIndex={0}
      onKeyDown={handleBoardKeyDown}
      aria-label="Snake game workspace — click or focus and use arrow keys or touch controls"
      className="space-y-3 rounded-[var(--radius-control)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-2">
        <div className="flex items-center gap-3 font-mono text-xs font-bold text-[var(--color-ink-primary)]">
          <span>Score: {state.score}</span>
          <span>Best: {state.bestScore}</span>
          <span className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 text-[11px]">
            {state.status === 'idle' ? 'Ready — Press Arrow or Tap Control' : state.status === 'running' ? 'Playing' : 'Game Over'}
          </span>
        </div>
        <button
          type="button"
          onClick={restartGame}
          className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
        >
          Restart
        </button>
      </div>

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <div
          role="grid"
          aria-label="Snake game board"
          className="grid shrink-0 grid-cols-12 gap-[2px] rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[#232724] p-2"
        >
          {Array.from({ length: GRID_SIZE }, (_, y) => (
            <div key={`row-${y}`} role="row" className="contents">
              {Array.from({ length: GRID_SIZE }, (__, x) => {
                const key = `${x},${y}`;
                const isHead = key === headKey;
                const isBody = snakeSet.has(key);
                const isFood = state.food.x === x && state.food.y === y;
                return (
                  <div
                    key={key}
                    role="gridcell"
                    aria-label={isHead ? `Snake head at ${x},${y}` : isFood ? `Food at ${x},${y}` : isBody ? `Snake body at ${x},${y}` : `Empty ${x},${y}`}
                    className={`h-4 w-4 rounded-[2px] sm:h-5 sm:w-5 ${
                      isHead
                        ? 'bg-[var(--color-ochre-folder)]'
                        : isBody
                          ? 'bg-[#77B27B]'
                          : isFood
                            ? 'bg-[var(--color-terracotta)]'
                            : 'bg-[#2F3530]'
                    }`}
                  />
                );
              })}
            </div>
          ))}
        </div>

        <div className="space-y-3 text-xs text-[var(--color-ink-primary)]">
          <p className="leading-relaxed">
            <strong>How to play:</strong> Focus the Snake board and use <strong>Arrow keys / WASD</strong> or the touch
            pad below to guide the snake onto orange blocks without hitting walls or yourself.
          </p>

          <div aria-label="Touch direction controls" className="inline-grid grid-cols-3 gap-1.5">
            <span />
            <button
              type="button"
              aria-label="Move Snake Up"
              onClick={() => changeDirection('UP')}
              className="flex h-10 w-10 items-center justify-center rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-sm font-bold shadow-[1px_1px_0px_#2B2723]"
            >
              ↑
            </button>
            <span />
            <button
              type="button"
              aria-label="Move Snake Left"
              onClick={() => changeDirection('LEFT')}
              className="flex h-10 w-10 items-center justify-center rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-sm font-bold shadow-[1px_1px_0px_#2B2723]"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Move Snake Down"
              onClick={() => changeDirection('DOWN')}
              className="flex h-10 w-10 items-center justify-center rounded-[5px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-sm font-bold shadow-[1px_1px_0px_#2B2723]"
            >
              ↓
            </button>
            <button
              type="button"
              aria-label="Move Snake Right"
              onClick={() => changeDirection('RIGHT')}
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
