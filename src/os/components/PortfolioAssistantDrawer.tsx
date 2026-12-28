import { useRef, useState, type FormEvent } from 'react';
import {
  ASSISTANT_SUGGESTED_QUESTIONS,
  MAX_ASSISTANT_QUERY_CHARS,
  answerPortfolioQuestion,
  type AssistantActionLink,
  type AssistantReply
} from '../../lib/portfolioAssistant.ts';
import type { AppId } from '../../data/verified/types.ts';
import { useModalA11y } from './useModalA11y.ts';

export interface PortfolioAssistantDrawerProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onOpenApp: (id: AppId) => void;
  readonly onOpenContact: () => void;
}

interface ExchangeItem {
  readonly id: string;
  readonly question: string;
  readonly reply: AssistantReply;
}

export function PortfolioAssistantDrawer({
  isOpen,
  onClose,
  onOpenApp,
  onOpenContact
}: PortfolioAssistantDrawerProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <PortfolioAssistantDialog
      onClose={onClose}
      onOpenApp={onOpenApp}
      onOpenContact={onOpenContact}
    />
  );
}

function PortfolioAssistantDialog({
  onClose,
  onOpenApp,
  onOpenContact
}: Omit<PortfolioAssistantDrawerProps, 'isOpen'>) {
  const [question, setQuestion] = useState('');
  const [exchanges, setExchanges] = useState<readonly ExchangeItem[]>(() => [
    {
      id: 'welcome-reply',
      question: 'Who is Kundan Kumar?',
      reply: answerPortfolioQuestion('Who is Kundan Kumar?')
    }
  ]);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useModalA11y(true, dialogRef, onClose, inputRef);

  const askQuestionText = (rawText: string) => {
    const trimmed = rawText.trim();
    if (trimmed === '') {
      return;
    }
    const reply = answerPortfolioQuestion(trimmed);
    setExchanges((prev) => [
      ...prev.slice(-12),
      { id: `ex-${Date.now()}-${prev.length}`, question: trimmed.slice(0, MAX_ASSISTANT_QUERY_CHARS), reply }
    ]);
    setQuestion('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    askQuestionText(question);
  };

  const handleAction = (link: AssistantActionLink) => {
    onClose();
    if (link.actionType === 'open_contact') {
      onOpenContact();
      return;
    }
    if (link.appId !== undefined) {
      onOpenApp(link.appId);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[900] flex items-center justify-center bg-black/35 p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="portfolio-assistant-title"
        className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[var(--radius-window)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] shadow-[var(--shadow-hard-md)]"
      >
        <div className="flex shrink-0 items-center justify-between border-b-2 border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3.5 py-2.5">
          <div className="min-w-0">
            <h2 id="portfolio-assistant-title" className="truncate font-sans text-sm font-bold text-[var(--color-ink-primary)]">
              Portfolio Knowledge Assistant (Local &amp; Deterministic)
            </h2>
            <p className="truncate font-mono text-[11px] font-semibold text-[var(--color-teal-primary)]">
              Answers strictly from approved public portfolio data — no external AI API
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Portfolio Assistant"
            className="shrink-0 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] hover:bg-[var(--color-terracotta)] hover:text-[var(--color-ink-inverse)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
          >
            Esc
          </button>
        </div>

        <div className="shrink-0 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/80 px-3.5 py-2.5">
          <p className="mb-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-[var(--color-ink-secondary)]">
            Quick Recruiter Questions
          </p>
          <div className="flex flex-wrap gap-1.5">
            {ASSISTANT_SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => askQuestionText(q)}
                className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-1 text-left font-sans text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-ochre-tint)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div
          role="log"
          aria-live="polite"
          aria-label="Assistant Conversation"
          className="os-scrollbar min-h-[180px] flex-1 space-y-3 overflow-y-auto p-3.5"
        >
          {exchanges.map((item) => (
            <article key={item.id} className="space-y-2 rounded-[var(--radius-control)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/50 p-3">
              <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">
                Q: {item.question}
              </p>
              <div className="space-y-1.5 rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3">
                <h3 className="text-sm font-bold text-[var(--color-ink-primary)]">{item.reply.heading}</h3>
                <p className="text-sm leading-relaxed text-[var(--color-ink-primary)]">{item.reply.answer}</p>
                <p className="font-mono text-[11px] font-semibold text-[var(--color-ink-secondary)]">
                  Integrity Note: {item.reply.statusDisclosure}
                </p>
                {item.reply.links.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {item.reply.links.map((link) => (
                      <button
                        key={`${item.id}-${link.label}`}
                        type="button"
                        onClick={() => handleAction(link)}
                        className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723] hover:bg-[var(--color-ochre-folder)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
                      >
                        {link.label} →
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex shrink-0 items-center gap-2 border-t border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-3"
        >
          <label htmlFor="assistant-question-input" className="sr-only">
            Ask a question about this portfolio
          </label>
          <input
            id="assistant-question-input"
            ref={inputRef}
            type="text"
            maxLength={MAX_ASSISTANT_QUERY_CHARS}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about projects, AssetFlow AI, SIH Next Route, backend/AI skills, resume, or contact..."
            className="min-w-0 flex-1 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-3 py-1.5 text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-secondary)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
          />
          <button
            type="submit"
            className="shrink-0 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-3.5 py-1.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
          >
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}
