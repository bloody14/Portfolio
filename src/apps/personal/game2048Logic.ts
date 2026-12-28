export type Direction2048 = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
export type Board2048 = readonly (readonly number[])[];

export const BOARD_SIZE_2048 = 4;

export interface SlideResult2048 {
  readonly board: Board2048;
  readonly scoreDelta: number;
  readonly moved: boolean;
}

export function createEmptyBoard2048(): number[][] {
  return Array.from({ length: BOARD_SIZE_2048 }, () =>
    Array.from({ length: BOARD_SIZE_2048 }, () => 0)
  );
}

export function cloneBoard2048(board: Board2048): number[][] {
  return board.map((row) => [...row]);
}

export function createInitialBoard2048(): Board2048 {
  const b = createEmptyBoard2048();
  b[0]![0] = 2;
  b[2]![1] = 2;
  return b;
}

export function spawnTile2048(board: Board2048, rng: () => number = Math.random): Board2048 {
  const empties: { r: number; c: number }[] = [];
  for (let r = 0; r < BOARD_SIZE_2048; r++) {
    for (let c = 0; c < BOARD_SIZE_2048; c++) {
      if ((board[r]?.[c] ?? 0) === 0) {
        empties.push({ r, c });
      }
    }
  }
  if (empties.length === 0) {
    return board;
  }
  const idx = Math.min(empties.length - 1, Math.floor(rng() * empties.length));
  const target = empties[idx]!;
  const value = rng() < 0.9 ? 2 : 4;
  const next = cloneBoard2048(board);
  next[target.r]![target.c] = value;
  return next;
}

export function createNewBoard2048(rng: () => number = Math.random): Board2048 {
  const first = spawnTile2048(createEmptyBoard2048(), rng);
  return spawnTile2048(first, rng);
}

function slideLineLeft(line: readonly number[]): {
  readonly line: readonly number[];
  readonly scoreDelta: number;
  readonly moved: boolean;
} {
  const nonZero = line.filter((n) => n !== 0);
  const merged: number[] = [];
  let scoreDelta = 0;

  let i = 0;
  while (i < nonZero.length) {
    const cur = nonZero[i]!;
    const next = nonZero[i + 1];
    if (next !== undefined && cur === next) {
      const combined = cur * 2;
      merged.push(combined);
      scoreDelta += combined;
      i += 2;
    } else {
      merged.push(cur);
      i += 1;
    }
  }

  while (merged.length < BOARD_SIZE_2048) {
    merged.push(0);
  }

  const moved = merged.some((val, idx) => val !== (line[idx] ?? 0));
  return { line: merged, scoreDelta, moved };
}

function transposeBoard(board: Board2048): number[][] {
  const out = createEmptyBoard2048();
  for (let r = 0; r < BOARD_SIZE_2048; r++) {
    for (let c = 0; c < BOARD_SIZE_2048; c++) {
      out[c]![r] = board[r]?.[c] ?? 0;
    }
  }
  return out;
}

export function slideBoard2048(board: Board2048, direction: Direction2048): SlideResult2048 {
  let scoreDelta = 0;
  let moved = false;

  if (direction === 'LEFT' || direction === 'RIGHT') {
    const out: number[][] = [];
    for (let r = 0; r < BOARD_SIZE_2048; r++) {
      const row = board[r] ?? [0, 0, 0, 0];
      const source = direction === 'RIGHT' ? [...row].reverse() : row;
      const res = slideLineLeft(source);
      const finalRow = direction === 'RIGHT' ? [...res.line].reverse() : [...res.line];
      out.push(finalRow);
      scoreDelta += res.scoreDelta;
      if (res.moved) {
        moved = true;
      }
    }
    return { board: out, scoreDelta: moved ? scoreDelta : 0, moved };
  }

  const transposed = transposeBoard(board);
  const res = slideBoard2048(transposed, direction === 'UP' ? 'LEFT' : 'RIGHT');
  return {
    board: transposeBoard(res.board),
    scoreDelta: res.moved ? res.scoreDelta : 0,
    moved: res.moved
  };
}

export function hasWon2048(board: Board2048): boolean {
  for (let r = 0; r < BOARD_SIZE_2048; r++) {
    for (let c = 0; c < BOARD_SIZE_2048; c++) {
      if ((board[r]?.[c] ?? 0) >= 2048) {
        return true;
      }
    }
  }
  return false;
}

export function hasValidMoves2048(board: Board2048): boolean {
  for (let r = 0; r < BOARD_SIZE_2048; r++) {
    for (let c = 0; c < BOARD_SIZE_2048; c++) {
      const val = board[r]?.[c] ?? 0;
      if (val === 0) {
        return true;
      }
      if (r + 1 < BOARD_SIZE_2048 && (board[r + 1]?.[c] ?? 0) === val) {
        return true;
      }
      if (c + 1 < BOARD_SIZE_2048 && (board[r]?.[c + 1] ?? 0) === val) {
        return true;
      }
    }
  }
  return false;
}
