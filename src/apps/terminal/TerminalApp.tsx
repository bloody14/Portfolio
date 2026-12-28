import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  MAX_TERMINAL_INPUT_CHARS,
  SUPPORTED_TERMINAL_COMMANDS,
  executeTerminalCommand
} from '../../lib/terminalParser.ts';
import { useTerminalStore } from './useTerminalStore.ts';
import type { AppId } from '../../data/verified/types.ts';

export interface TerminalAppProps {
  readonly onOpenApp?: (id: AppId) => void;
  readonly onOpenContact?: () => void;
}

const QUICK_CHIPS = ['help', 'about', 'projects', 'skills', 'open projects', 'clear'] as const;

export function TerminalApp({ onOpenApp, onOpenContact }: TerminalAppProps) {
  const lines = useTerminalStore((s) => s.lines);
  const history = useTerminalStore((s) => s.history);
  const appendInteraction = useTerminalStore((s) => s.appendInteraction);
  const pushHistory = useTerminalStore((s) => s.pushHistory);
  const clearOutput = useTerminalStore((s) => s.clearOutput);

  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const outputRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (outputRef.current !== null) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [lines]);

  const runCommand = (rawCommand: string) => {
    const result = executeTerminalCommand(rawCommand);
    pushHistory(rawCommand);
    setHistoryIndex(-1);

    if (result.effect.type === 'clear') {
      clearOutput();
      return;
    }

    appendInteraction(rawCommand, result.lines);

    if (result.effect.type === 'open_app') {
      onOpenApp?.(result.effect.appId);
    } else if (result.effect.type === 'open_contact') {
      onOpenContact?.();
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (input.trim() === '') {
      return;
    }
    const current = input;
    setInput('');
    runCommand(current);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      if (history.length === 0) {
        return;
      }
      event.preventDefault();
      const nextIdx = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInput(history[nextIdx] ?? '');
      return;
    }

    if (event.key === 'ArrowDown') {
      if (historyIndex === -1) {
        return;
      }
      event.preventDefault();
      if (historyIndex >= history.length - 1) {
        setHistoryIndex(-1);
        setInput('');
        return;
      }
      const nextIdx = historyIndex + 1;
      setHistoryIndex(nextIdx);
      setInput(history[nextIdx] ?? '');
      return;
    }

    if (event.key === 'Tab') {
      const trimmed = input.trim().toLowerCase();
      if (trimmed !== '' && !trimmed.includes(' ')) {
        const match = SUPPORTED_TERMINAL_COMMANDS.find((cmd) => cmd.startsWith(trimmed));
        if (match !== undefined) {
          event.preventDefault();
          setInput(match);
        }
      }
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="flex h-full min-h-[220px] flex-col bg-[var(--color-terminal-bg)] font-mono text-xs text-[var(--color-terminal-fg)] sm:text-sm"
    >
      <div
        className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-white/10 bg-black/25 px-3 py-1.5"
        aria-label="Quick Terminal Commands"
      >
        {QUICK_CHIPS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              runCommand(cmd);
              inputRef.current?.focus();
            }}
            className="rounded-[4px] border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#E8E2D4] hover:border-[#74B9BE] hover:bg-white/20"
          >
            {cmd}
          </button>
        ))}
      </div>

      <div
        ref={outputRef}
        role="log"
        aria-live="polite"
        aria-label="Terminal Output"
        className="os-terminal-scrollbar flex-1 space-y-1 overflow-y-auto px-3.5 py-2.5 leading-relaxed"
      >
        {lines.map((line) => {
          const colorClass =
            line.kind === 'prompt'
              ? 'font-semibold text-[var(--color-terminal-prompt)]'
              : line.kind === 'accent'
                ? 'font-semibold text-[var(--color-terminal-accent)]'
                : line.kind === 'warn'
                  ? 'text-[var(--color-terminal-warn)]'
                  : line.kind === 'error'
                    ? 'font-semibold text-[#F4978E]'
                    : 'text-[var(--color-terminal-fg)]';
          return (
            <p key={line.id} className={`whitespace-pre-wrap break-words ${colorClass}`}>
              {line.text}
            </p>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-white/10 bg-black/30 px-3.5 py-2 focus-within:ring-2 focus-within:ring-[#74B9BE]"
      >
        <label htmlFor="portfolio-sh-input" className="shrink-0 font-semibold text-[var(--color-terminal-prompt)]">
          visitor@dev-os ~ %
        </label>
        <input
          id="portfolio-sh-input"
          ref={inputRef}
          type="text"
          autoComplete="off"
          spellCheck={false}
          maxLength={MAX_TERMINAL_INPUT_CHARS}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="help"
          className="min-w-0 flex-1 bg-transparent text-[var(--color-terminal-fg)] caret-[#74B9BE] outline-none placeholder:text-[#8E9692]"
        />
        <button
          type="submit"
          className="rounded-[4px] border border-white/25 bg-white/10 px-2 py-0.5 text-xs font-semibold text-[var(--color-terminal-fg)] hover:bg-white/20"
        >
          Run
        </button>
      </form>
    </div>
  );
}
