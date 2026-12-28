import { useCallback, useEffect, useState } from 'react';

interface Point {
  readonly x: number;
  readonly y: number;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type GameStatus = 'idle' | 'running' | 'paused' | 'over';

const GRID_SIZE = 12;
const INITIAL_SNAKE: readonly Point[] = [
  { x: 5, y: 6 },
  { x: 4, y: 6 },
  { x: 3, y: 6 }
];

function spawnFood(snake: readonly Point[]): Point {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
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
  const index = (snake.length * 7 + (snake[0]?.x ?? 0) * 3) % candidates.length;
  return candidates[index] ?? { x: 8, y: 6 };
}

function isOpposite(a: Direction, b: Direction): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

export function SnakeGame() {
  const [snake, setSnake] = useState<readonly Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 8, y: 6 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [status, setStatus] = useState<GameStatus>('idle');
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(0);

  const changeDirection = useCallback((nextDir: Direction) => {
    setDirection((prev) => (isOpposite(prev, nextDir) ? prev : nextDir));
    setStatus((cur) => (cur === 'idle' ? 'running' : cur));
  }, []);

  const restartGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setFood({ x: 8, y: 6 });
    setDirection('RIGHT');
    setScore(0);
    setStatus('running');
  }, []);

  const stepSnake = useCallback(() => {
    setSnake((prevSnake) => {
      const head = prevSnake[0];
      if (head === undefined) {
        return prevSnake;
      }
      const nextHead: Point =
        direction === 'UP'
          ? { x: head.x, y: head.y - 1 }
          : direction === 'DOWN'
            ? { x: head.x, y: head.y + 1 }
            : direction === 'LEFT'
              ? { x: head.x - 1, y: head.y }
              : { x: head.x + 1, y: head.y };

      const hitWall =
        nextHead.x < 0 || nextHead.x >= GRID_SIZE || nextHead.y < 0 || nextHead.y >= GRID_SIZE;
      const ateFood = nextHead.x === food.x && nextHead.y === food.y;
      const bodyToCheck = ateFood ? prevSnake : prevSnake.slice(0, -1);
      const hitSelf = bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y);

      if (hitWall || hitSelf) {
        setStatus('over');
        return prevSnake;
      }

      const grown = ateFood ? [nextHead, ...prevSnake] : [nextHead, ...prevSnake.slice(0, -1)];
      if (ateFood) {
        setFood(spawnFood(grown));
        setScore((prev) => {
          const updated = prev + 1;
          setBestScore((best) => Math.max(best, updated));
          return updated;
        });
      }
      return grown;
    });
  }, [direction, food]);

  useEffect(() => {
    if (status !== 'running') {
      return;
    }
    const timer = window.setInterval(stepSnake, 180);
    return () => window.clearInterval(timer);
  }, [status, stepSnake]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        return;
      }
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
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [changeDirection]);

  const snakeSet = new Set(snake.map((p) => `${p.x},${p.y}`));
  const headKey = snake[0] !== undefined ? `${snake[0].x},${snake[0].y}` : '';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-2">
        <div className="flex items-center gap-3 font-mono text-xs font-bold text-[var(--color-ink-primary)]">
          <span>Score: {score}</span>
          <span>Best: {bestScore}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {status === 'running' ? (
            <button
              type="button"
              onClick={() => setStatus('paused')}
              className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2.5 py-1 font-mono text-xs font-semibold"
            >
              Pause
            </button>
          ) : (
            <button
              type="button"
              onClick={() => (status === 'over' ? restartGame() : setStatus('running'))}
              className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-2.5 py-1 font-mono text-xs font-bold"
            >
              {status === 'over' ? 'Play Again' : status === 'paused' ? 'Resume' : 'Start'}
            </button>
          )}
          <button
            type="button"
            onClick={restartGame}
            className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2.5 py-1 font-mono text-xs font-semibold"
          >
            Restart
          </button>
        </div>
      </div>

      <p className="text-xs text-[var(--color-ink-secondary)]">
        Use Arrow keys, WASD, or the touch pad below to collect ochre targets without hitting walls.
      </p>

      <div className="relative mx-auto w-full max-w-[264px]">
        <div
          role="grid"
          aria-label="Snake game board"
          className="grid aspect-square w-full grid-cols-12 gap-[1px] rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[var(--color-border-strong)] p-0.5"
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, idx) => {
            const x = idx % GRID_SIZE;
            const y = Math.floor(idx / GRID_SIZE);
            const key = `${x},${y}`;
            const isHead = key === headKey;
            const isBody = snakeSet.has(key);
            const isFood = x === food.x && y === food.y;
            return (
              <div
                key={key}
                className={
                  isHead
                    ? 'rounded-[2px] bg-[#1F6E75]'
                    : isBody
                      ? 'rounded-[2px] bg-[#6BA6AB]'
                      : isFood
                        ? 'rounded-full bg-[#E6B85C]'
                        : 'bg-[#FAF6ED]'
                }
              />
            );
          })}
        </div>

        {status === 'over' ? (
          <div
            role="status"
            className="mt-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] px-3 py-2 text-center font-mono text-xs font-bold text-[var(--color-ink-primary)]"
          >
            Game Over — Final Score: {score}
          </div>
        ) : null}
      </div>

      <div aria-label="Touch direction controls" className="mx-auto grid max-w-[196px] grid-cols-3 gap-1.5">
        <span />
        <button
          type="button"
          onClick={() => changeDirection('UP')}
          aria-label="Move Snake Up"
          className="min-h-[44px] rounded-[6px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-sm font-bold active:bg-[var(--color-teal-tint)]"
        >
          ↑
        </button>
        <span />
        <button
          type="button"
          onClick={() => changeDirection('LEFT')}
          aria-label="Move Snake Left"
          className="min-h-[44px] rounded-[6px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-sm font-bold active:bg-[var(--color-teal-tint)]"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => changeDirection('DOWN')}
          aria-label="Move Snake Down"
          className="min-h-[44px] rounded-[6px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-sm font-bold active:bg-[var(--color-teal-tint)]"
        >
          ↓
        </button>
        <button
          type="button"
          onClick={() => changeDirection('RIGHT')}
          aria-label="Move Snake Right"
          className="min-h-[44px] rounded-[6px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] font-mono text-sm font-bold active:bg-[var(--color-teal-tint)]"
        >
          →
        </button>
      </div>
    </div>
  );
}
