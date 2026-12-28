import { create } from 'zustand';
import {
  MAX_HISTORY_ENTRIES,
  MAX_LINE_CHARS,
  MAX_OUTPUT_LINES,
  MAX_TERMINAL_INPUT_CHARS,
  sanitizeTerminalText,
  type TerminalLine
} from '../../lib/terminalParser.ts';

let lineCounter = 0;
function nextLineId(): string {
  lineCounter += 1;
  return `term-line-${lineCounter}`;
}

export const INITIAL_TERMINAL_LINES: readonly TerminalLine[] = [
  {
    id: 'term-boot-1',
    kind: 'accent',
    text: 'portfolio-sh v0.2.0 — safe simulated allowlisted CLI (zero shell execution)'
  },
  {
    id: 'term-boot-2',
    kind: 'info',
    text: 'Type "help" to inspect commands, or try "about", "projects", "skills", "open projects".'
  }
];

export interface TerminalState {
  readonly lines: readonly TerminalLine[];
  readonly history: readonly string[];
  readonly appendInteraction: (promptText: string, responseLines: readonly Omit<TerminalLine, 'id'>[]) => void;
  readonly pushHistory: (cmd: string) => void;
  readonly clearOutput: () => void;
}

export const useTerminalStore = create<TerminalState>((set) => ({
  lines: INITIAL_TERMINAL_LINES,
  history: [],

  appendInteraction: (promptText, responseLines) =>
    set((state) => {
      const cleanPrompt = sanitizeTerminalText(promptText).slice(0, MAX_TERMINAL_INPUT_CHARS);
      const incoming: TerminalLine[] = [
        {
          id: nextLineId(),
          kind: 'prompt',
          text: `visitor@dev-os:~$ ${cleanPrompt}`.slice(0, MAX_LINE_CHARS)
        },
        ...responseLines.map((line) => ({
          ...line,
          id: nextLineId(),
          text: sanitizeTerminalText(line.text).slice(0, MAX_LINE_CHARS)
        }))
      ];
      const merged = [...state.lines, ...incoming];
      const trimmed = merged.length > MAX_OUTPUT_LINES ? merged.slice(merged.length - MAX_OUTPUT_LINES) : merged;
      return { lines: trimmed };
    }),

  pushHistory: (cmd) =>
    set((state) => {
      const cleaned = sanitizeTerminalText(cmd).slice(0, MAX_TERMINAL_INPUT_CHARS);
      if (cleaned.length === 0 || state.history[state.history.length - 1] === cleaned) {
        return state;
      }
      const next = [...state.history, cleaned];
      return {
        history: next.length > MAX_HISTORY_ENTRIES ? next.slice(next.length - MAX_HISTORY_ENTRIES) : next
      };
    }),

  clearOutput: () =>
    set({
      lines: [
        {
          id: nextLineId(),
          kind: 'info',
          text: 'Buffer cleared. Type "help" for available commands.'
        }
      ]
    })
}));
