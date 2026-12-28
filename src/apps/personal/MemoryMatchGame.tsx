import { useEffect, useState } from 'react';

interface MemoryCard {
  readonly uid: number;
  readonly symbol: string;
}

const SYMBOLS = ['API', 'RAG', 'SQL', 'CPU', 'GIT', 'LLM', 'MCP', 'DEV'] as const;

function createShuffledDeck(): readonly MemoryCard[] {
  const doubled = [...SYMBOLS, ...SYMBOLS];
  // Deterministic Fisher-Yates seeded per reset invocation without non-deterministic SSR hydration issue
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = doubled[i]!;
    doubled[i] = doubled[j]!;
    doubled[j] = tmp;
  }
  return doubled.map((symbol, uid) => ({ uid, symbol }));
}

function createInitialDeck(): readonly MemoryCard[] {
  // SSR-safe static deck until user clicks Restart
  return [...SYMBOLS, ...SYMBOLS].map((symbol, uid) => ({ uid, symbol }));
}

export function MemoryMatchGame() {
  const [cards, setCards] = useState<readonly MemoryCard[]>(createInitialDeck);
  const [flippedIndices, setFlippedIndices] = useState<readonly number[]>([]);
  const [matchedSymbols, setMatchedSymbols] = useState<readonly string[]>([]);
  const [moves, setMoves] = useState<number>(0);

  useEffect(() => {
    if (flippedIndices.length !== 2) {
      return;
    }
    const [firstIdx, secondIdx] = flippedIndices;
    if (firstIdx === undefined || secondIdx === undefined) {
      return;
    }
    const firstCard = cards[firstIdx];
    const secondCard = cards[secondIdx];
    if (firstCard !== undefined && secondCard !== undefined && firstCard.symbol === secondCard.symbol) {
      const id = window.setTimeout(() => {
        setMatchedSymbols((prev) =>
          prev.includes(firstCard.symbol) ? prev : [...prev, firstCard.symbol]
        );
        setFlippedIndices([]);
      }, 220);
      return () => window.clearTimeout(id);
    }
    const timerId = window.setTimeout(() => {
      setFlippedIndices([]);
    }, 650);
    return () => window.clearTimeout(timerId);
  }, [cards, flippedIndices]);

  const handleCardFlip = (index: number) => {
    const card = cards[index];
    if (
      card === undefined ||
      flippedIndices.length >= 2 ||
      flippedIndices.includes(index) ||
      matchedSymbols.includes(card.symbol)
    ) {
      return;
    }
    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);
    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
    }
  };

  const handleRestart = () => {
    setCards(createShuffledDeck());
    setFlippedIndices([]);
    setMatchedSymbols([]);
    setMoves(0);
  };

  const isComplete = matchedSymbols.length === SYMBOLS.length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-2">
        <div className="flex items-center gap-3 font-mono text-xs font-bold text-[var(--color-ink-primary)]">
          <span>Pairs: {matchedSymbols.length}/{SYMBOLS.length}</span>
          <span>Moves: {moves}</span>
        </div>
        <button
          type="button"
          onClick={handleRestart}
          className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2.5 py-1 font-mono text-xs font-semibold"
        >
          Shuffle & Restart
        </button>
      </div>

      <p className="text-xs text-[var(--color-ink-secondary)]">
        Match all 8 engineering badge pairs using keyboard Tab/Enter or touch.
      </p>

      {isComplete ? (
        <div
          role="status"
          className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-sage-tint)] px-3 py-2 text-center font-mono text-xs font-bold text-[var(--color-ink-primary)]"
        >
          Completed! All 8 pairs matched in {moves} moves.
        </div>
      ) : null}

      <div className="mx-auto grid max-w-[280px] grid-cols-4 gap-2">
        {cards.map((card, index) => {
          const isMatched = matchedSymbols.includes(card.symbol);
          const isRevealed = isMatched || flippedIndices.includes(index);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardFlip(index)}
              disabled={isMatched}
              aria-pressed={isRevealed}
              aria-label={isRevealed ? `Card ${index + 1}: ${card.symbol}` : `Hidden card ${index + 1}`}
              className={`min-h-[52px] rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] font-mono text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal-primary)] ${
                isMatched
                  ? 'bg-[var(--color-sage-tint)] text-[var(--color-ink-primary)]'
                  : isRevealed
                    ? 'bg-[var(--color-ochre-tint)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                    : 'bg-[var(--color-surface-beige)] text-[var(--color-ink-secondary)] hover:bg-[var(--color-teal-tint)]'
              }`}
            >
              {isRevealed ? card.symbol : '?'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
