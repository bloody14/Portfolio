import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ASSISTANT_SUGGESTED_QUESTIONS,
  ASSISTANT_WELCOME_MESSAGE,
  MAX_ASSISTANT_QUERY_CHARS,
  answerPortfolioQuestion,
  askPortfolioAssistant,
  sanitizeAndValidateAssistantQuery,
  type AssistantActionLink,
  type AssistantReply
} from '../../lib/portfolioAssistant.ts';
import {
  AssistantApiError,
  resolveActivePortfolioApiClient,
  type PortfolioApiClient
} from '../../services/PortfolioApiClient.ts';
import { AssistantBotIcon } from '../../components/icons/OsIcons.tsx';
import type { AppId } from '../../data/verified/types.ts';
import { useModalA11y } from './useModalA11y.ts';

export interface PortfolioAssistantDrawerProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onOpenApp: (id: AppId) => void;
  readonly onBackgroundOpenApp?: ((id: AppId) => void) | undefined;
  readonly onOpenContact: () => void;
  readonly onStartTour?: (() => void) | undefined;
  readonly apiClient?: PortfolioApiClient | undefined;
}

interface ExchangeItem {
  readonly id: string;
  readonly question: string;
  readonly reply: AssistantReply;
}

interface FailedExchangeState {
  readonly question: string;
  readonly errorMessage: string;
  readonly isRetryable: boolean;
}

export function PortfolioAssistantDrawer({
  isOpen,
  onClose,
  onOpenApp,
  onBackgroundOpenApp,
  onOpenContact,
  onStartTour,
  apiClient
}: PortfolioAssistantDrawerProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <PortfolioAssistantDialog
      onClose={onClose}
      onOpenApp={onOpenApp}
      onBackgroundOpenApp={onBackgroundOpenApp}
      onOpenContact={onOpenContact}
      onStartTour={onStartTour}
      apiClient={apiClient}
    />
  );
}

function PortfolioAssistantDialog({
  onClose,
  onOpenApp,
  onBackgroundOpenApp,
  onOpenContact,
  onStartTour,
  apiClient
}: Omit<PortfolioAssistantDrawerProps, 'isOpen'>) {
  const activeClient = apiClient ?? resolveActivePortfolioApiClient();
  const [question, setQuestion] = useState('');
  const [exchanges, setExchanges] = useState<readonly ExchangeItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [failedState, setFailedState] = useState<FailedExchangeState | null>(null);
  const [inputNotice, setInputNotice] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useModalA11y(true, dialogRef, onClose, inputRef);

  useEffect(() => {
    if (typeof logEndRef.current?.scrollIntoView === 'function') {
      logEndRef.current.scrollIntoView({ behavior: 'auto', block: 'end' });
    }
  }, [exchanges, isLoading, failedState]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const applySafeAutoNavigation = (reply: AssistantReply) => {
    const nav = reply.autoNavigation;
    if (nav === undefined) {
      return;
    }
    if (nav.actionType === 'open_app' && nav.appId !== undefined) {
      onBackgroundOpenApp?.(nav.appId);
    }
  };

  const submitQuery = (rawText: string) => {
    if (isLoading) {
      return;
    }
    setInputNotice(null);
    const validation = sanitizeAndValidateAssistantQuery(rawText);
    const displayQuestion = validation.cleanQuery.slice(0, MAX_ASSISTANT_QUERY_CHARS);
    if (!validation.ok && validation.errorReason === 'empty') {
      setInputNotice('Enter a question or pick one of the suggested prompts above.');
      return;
    }

    if (!validation.ok && validation.errorReason === 'too_long') {
      const lenReply = answerPortfolioQuestion(rawText);
      setExchanges((prev) => [
        ...prev.slice(-14),
        { id: `ex-${Date.now()}-${prev.length}`, question: `${displayQuestion}…`, reply: lenReply }
      ]);
      setFailedState(null);
      setQuestion('');
      return;
    }

    // Fast synchronous local deterministic path when no hosted LLM endpoint is configured
    if (!activeClient.enabled || activeClient.requestAssistant === undefined) {
      const localReply = answerPortfolioQuestion(displayQuestion);
      applySafeAutoNavigation(localReply);
      setExchanges((prev) => [
        ...prev.slice(-14),
        { id: `ex-${Date.now()}-${prev.length}`, question: displayQuestion, reply: localReply }
      ]);
      setFailedState(null);
      setQuestion('');
      return;
    }

    // Asynchronous hosted LLM path (API Gateway -> Lambda -> Hosted LLM)
    setFailedState(null);
    setIsLoading(true);
    setQuestion('');

    const controller = new AbortController();
    abortControllerRef.current?.abort();
    abortControllerRef.current = controller;

    const historyPayload = exchanges.flatMap((ex) => [
      { role: 'user' as const, text: ex.question },
      { role: 'assistant' as const, text: ex.reply.answer }
    ]);

    void askPortfolioAssistant(displayQuestion, {
      apiClient: activeClient,
      sessionHistory: historyPayload,
      signal: controller.signal
    })
      .then((reply) => {
        if (controller.signal.aborted) {
          return;
        }
        applySafeAutoNavigation(reply);
        setExchanges((prev) => [
          ...prev.slice(-14),
          { id: `ex-${Date.now()}-${prev.length}`, question: displayQuestion, reply }
        ]);
        setFailedState(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const message =
          err instanceof AssistantApiError
            ? err.message
            : 'Unable to complete hosted AI request. You can retry or fall back to local portfolio knowledge.';
        setFailedState({
          question: displayQuestion,
          errorMessage: message,
          isRetryable: err instanceof AssistantApiError ? err.isRetryable : true
        });
      })
      .finally(() => {
        if (abortControllerRef.current === controller) {
          setIsLoading(false);
        }
      });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitQuery(question);
  };

  const handleRetry = () => {
    if (failedState === null || isLoading) {
      return;
    }
    submitQuery(failedState.question);
  };

  const handleFallbackLocal = () => {
    if (failedState === null || isLoading) {
      return;
    }
    const localReply = answerPortfolioQuestion(failedState.question);
    applySafeAutoNavigation(localReply);
    setExchanges((prev) => [
      ...prev.slice(-14),
      { id: `ex-${Date.now()}-${prev.length}`, question: failedState.question, reply: localReply }
    ]);
    setFailedState(null);
  };

  const handleClear = () => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setFailedState(null);
    setInputNotice(null);
    setExchanges([]);
    setQuestion('');
    inputRef.current?.focus();
  };

  const handleAction = (link: AssistantActionLink) => {
    onClose();
    if (link.actionType === 'open_contact') {
      onOpenContact();
      return;
    }
    if (link.actionType === 'start_tour') {
      onStartTour?.();
      return;
    }
    if (link.appId !== undefined) {
      onOpenApp(link.appId);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[900] flex items-end justify-center bg-black/35 p-2 sm:items-center sm:p-4"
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
        aria-busy={isLoading}
        className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[var(--radius-window)] border-2 border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] shadow-[var(--shadow-hard-md)]"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b-2 border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <AssistantBotIcon className="h-7 w-7 shrink-0" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2
                  id="portfolio-assistant-title"
                  className="truncate font-sans text-sm font-bold text-[var(--color-ink-primary)]"
                >
                  Kundan&apos;s AI Portfolio Assistant
                </h2>
                <span className="rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--color-teal-primary)]">
                  {activeClient.enabled ? 'Hosted LLM API' : 'Local RAG Engine (Mock / Deterministic)'}
                </span>
              </div>
              <p className="truncate font-mono text-[11px] font-semibold text-[var(--color-teal-primary)]">
                {activeClient.enabled
                  ? 'Grounded via portfolio knowledge base + AWS API proxy'
                  : 'Grounded strictly in approved public portfolio knowledge — zero paid LLM API'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear conversation"
              className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--color-ink-primary)] hover:bg-[var(--color-ochre-tint)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Portfolio Assistant"
              className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] hover:bg-[var(--color-terracotta)] hover:text-[var(--color-ink-inverse)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
            >
              Esc
            </button>
          </div>
        </div>

        <div className="shrink-0 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/85 px-3.5 py-2">
          <p className="mb-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-[var(--color-ink-secondary)]">
            Suggested Questions
          </p>
          <div className="os-scrollbar flex max-h-20 flex-wrap gap-1.5 overflow-y-auto pr-1">
            {ASSISTANT_SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isLoading}
                onClick={() => submitQuery(q)}
                className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-1 text-left font-sans text-xs font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-ochre-tint)] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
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
          className="os-scrollbar min-h-[200px] flex-1 space-y-3 overflow-y-auto p-3.5"
        >
          <article className="space-y-1.5 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]/35 p-3">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wide text-[var(--color-teal-primary)]">
              Welcome · Grounded Guide
            </p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--color-ink-primary)]">
              {ASSISTANT_WELCOME_MESSAGE}
            </p>
          </article>

          {exchanges.map((item) => (
            <article
              key={item.id}
              className="space-y-2 rounded-[var(--radius-control)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/55 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">
                  You: {item.question}
                </p>
                <span className="shrink-0 rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--color-ink-secondary)]">
                  {item.reply.providerMode === 'hosted_llm' ? 'Hosted LLM' : 'Local Mock RAG'}
                </span>
              </div>

              <div className="space-y-2 rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3">
                <h3 className="text-sm font-bold text-[var(--color-ink-primary)]">{item.reply.heading}</h3>
                <p className="text-sm leading-relaxed text-[var(--color-ink-primary)]">{item.reply.answer}</p>
                <p className="font-mono text-[11px] font-semibold text-[var(--color-ink-secondary)]">
                  Integrity Note: {item.reply.statusDisclosure}
                </p>

                {item.reply.citations.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="font-mono text-[10px] font-bold uppercase text-[var(--color-ink-secondary)]">
                      Sources:
                    </span>
                    {item.reply.citations.map((cite) => (
                      <span
                        key={`${item.id}-${cite.docId}`}
                        title={cite.sourceRef}
                        className="rounded-[3px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--color-ink-primary)]"
                      >
                        {cite.docId} ({cite.verifiedStatus})
                      </span>
                    ))}
                  </div>
                ) : null}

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

          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-2.5 font-mono text-xs font-semibold text-[var(--color-teal-primary)]"
            >
              <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-teal-primary)]" />
              <span>Retrieving grounded portfolio knowledge &amp; preparing answer...</span>
            </div>
          ) : null}

          {failedState !== null ? (
            <div
              role="alert"
              className="space-y-2 rounded-[var(--radius-control)] border-2 border-[var(--color-terracotta)] bg-[var(--color-surface-paper)] p-3"
            >
              <p className="font-mono text-xs font-bold text-[var(--color-terracotta-text)]">
                Error: {failedState.errorMessage}
              </p>
              <div className="flex flex-wrap gap-2">
                {failedState.isRetryable ? (
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
                  >
                    Retry
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleFallbackLocal}
                  className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
                >
                  Use Local Grounded Answer
                </button>
              </div>
            </div>
          ) : null}

          <div ref={logEndRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="shrink-0 space-y-1.5 border-t border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-3"
        >
          {inputNotice !== null ? (
            <p role="status" className="font-mono text-[11px] font-semibold text-[var(--color-terracotta-text)]">
              {inputNotice}
            </p>
          ) : null}
          <div className="flex items-center gap-2">
            <label htmlFor="assistant-question-input" className="sr-only">
              Ask a question about this portfolio
            </label>
            <input
              id="assistant-question-input"
              ref={inputRef}
              type="text"
              maxLength={MAX_ASSISTANT_QUERY_CHARS}
              value={question}
              disabled={isLoading}
              onChange={(e) => {
                setQuestion(e.target.value);
                if (inputNotice !== null) {
                  setInputNotice(null);
                }
              }}
              placeholder="Ask about Kundan, AssetFlow AI, NexRoute, RAG, Backend Studio, or resume..."
              className="min-w-0 flex-1 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-3 py-1.5 text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-secondary)] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="shrink-0 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-3.5 py-1.5 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)]"
            >
              {isLoading ? 'Asking…' : 'Ask'}
            </button>
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] text-[var(--color-ink-secondary)]">
            <span>Allowlisted navigation only · Read-only portfolio grounding</span>
            <span>
              {question.length}/{MAX_ASSISTANT_QUERY_CHARS}
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
