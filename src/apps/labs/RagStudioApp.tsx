import { useMemo, useState } from 'react';
import {
  MAX_CUSTOM_DOC_CHARS,
  MAX_RAG_QUERY_CHARS,
  SAMPLE_RAG_CORPUS,
  SAMPLE_RAG_QUERIES,
  buildGroundedContextXml,
  chunkDocuments,
  runLocalRagRetrieval,
  type RagSourceDoc,
  type RetrievalMode
} from '../../lib/ragEngine.ts';
import type { AppId } from '../../data/verified/types.ts';
import { StudioChrome, type StudioMode } from './StudioChrome.tsx';

export interface RagStudioAppProps {
  readonly onOpenApp?: ((id: AppId) => void) | undefined;
}

export function RagStudioApp({ onOpenApp }: RagStudioAppProps) {
  const [mode, setMode] = useState<StudioMode>('explore');
  const [query, setQuery] = useState<string>(SAMPLE_RAG_QUERIES[0]!.query);
  const [retrievalMode, setRetrievalMode] = useState<RetrievalMode>('hybrid');
  const [rerankEnabled, setRerankEnabled] = useState<boolean>(true);
  const [chunkWords, setChunkWords] = useState<number>(24);
  const [overlapWords, setOverlapWords] = useState<number>(6);
  const [customDocText, setCustomDocText] = useState<string>('');

  const corpus: readonly RagSourceDoc[] = useMemo(() => {
    if (customDocText.trim().length === 0) {
      return SAMPLE_RAG_CORPUS;
    }
    return [
      ...SAMPLE_RAG_CORPUS,
      {
        id: 'doc-custom',
        title: 'Custom Pasted Note',
        content: customDocText
      }
    ];
  }, [customDocText]);

  const chunks = useMemo(() => chunkDocuments(corpus, chunkWords, overlapWords), [corpus, chunkWords, overlapWords]);
  const ranked = useMemo(
    () => runLocalRagRetrieval(query, chunks, retrievalMode, rerankEnabled),
    [query, chunks, retrievalMode, rerankEnabled]
  );

  const positiveRanked = ranked.filter((r) => r.finalScore > 0);
  const topThree = positiveRanked.slice(0, 3);
  const matchedGolden = SAMPLE_RAG_QUERIES.find((item) => item.query.trim() === query.trim());
  const firstHitIndex =
    matchedGolden !== undefined
      ? positiveRanked.findIndex((item) => item.chunk.docId === matchedGolden.expectedDocId)
      : -1;
  const queryReciprocalRank = firstHitIndex >= 0 ? 1 / (firstHitIndex + 1) : 0;

  const goldenCorpusMrr = useMemo(() => {
    const sum = SAMPLE_RAG_QUERIES.reduce((acc, item) => {
      const results = runLocalRagRetrieval(item.query, chunks, retrievalMode, rerankEnabled).filter(
        (r) => r.finalScore > 0
      );
      const rankIdx = results.findIndex((r) => r.chunk.docId === item.expectedDocId);
      return acc + (rankIdx >= 0 ? 1 / (rankIdx + 1) : 0);
    }, 0);
    return sum / SAMPLE_RAG_QUERIES.length;
  }, [chunks, retrievalMode, rerankEnabled]);

  return (
    <StudioChrome
      title="RAG Studio — Document Search, Chunking & Grounded Citations"
      integrityNote="Working Local Demonstration — Deterministic Client BM25 + Feature-Vector RRF (No External LLM API)"
      mode={mode}
      onChangeMode={setMode}
      onOpenApp={onOpenApp}
    >
      {mode === 'explore' ? (
        <section
          aria-label="Explore Mode Explanation"
          className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/70 p-3"
        >
          <p className="text-xs leading-relaxed text-[var(--color-ink-primary)]">
            <strong>How RAG works in plain English:</strong> Instead of guessing from memory, the system first{' '}
            <strong>splits documents into chunks</strong>, searches both <strong>exact words</strong> and{' '}
            <strong>related concepts</strong>, picks the strongest matching paragraphs, and wraps them as citations for
            the answer.
          </p>
        </section>
      ) : (
        <section
          aria-label="Technical Mode Architecture"
          className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/70 p-3"
        >
          <p className="font-mono text-xs leading-relaxed text-[var(--color-ink-primary)]">
            Deterministic local pipeline: word-window chunking with overlap -&gt; BM25-lite IDF/TF lexical scoring +
            8-axis concept cosine similarity -&gt; Reciprocal Rank Fusion (1 / (60 + rank)) -&gt; multi-signal rerank
            boost -&gt; XML-delimited context assembly.
          </p>
        </section>
      )}

      <section
        aria-label="Sample Queries & Retrieval Controls"
        className="space-y-3 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3.5"
      >
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">
            1. Pick a Sample Query or Ask Your Own
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_RAG_QUERIES.map((sq) => (
              <button
                key={sq.id}
                type="button"
                onClick={() => setQuery(sq.query)}
                aria-pressed={query.trim() === sq.query}
                className={`rounded-[4px] border px-2.5 py-1 text-left font-sans text-xs font-semibold ${
                  query === sq.query
                    ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] shadow-[1px_1px_0px_#2B2723]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] hover:border-[var(--color-border-strong)]'
                }`}
              >
                {sq.query}
              </button>
            ))}
          </div>

          <label htmlFor="rag-query-input" className="sr-only">
            Search query
          </label>
          <input
            id="rag-query-input"
            type="text"
            maxLength={MAX_RAG_QUERY_CHARS}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a search question…"
            className="w-full rounded-[4px] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-3 py-2 font-sans text-sm text-[var(--color-ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-teal-primary)]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/65 p-2.5">
            <p className="font-mono text-[11px] font-bold uppercase text-[var(--color-ink-primary)]">
              2. Retrieval Mode & Reranking
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'hybrid', label: 'Hybrid (Keyword + Vector)' },
                  { id: 'keyword', label: 'Keyword Only' },
                  { id: 'vector', label: 'Concept Vector' }
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRetrievalMode(opt.id)}
                  aria-pressed={retrievalMode === opt.id}
                  className={`rounded-[4px] border px-2 py-1 font-mono text-[11px] font-semibold ${
                    retrievalMode === opt.id
                      ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <label className="mt-1 flex items-center gap-2 font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
              <input
                type="checkbox"
                checked={rerankEnabled}
                onChange={(e) => setRerankEnabled(e.target.checked)}
              />
              Enable Multi-Signal Reranker Boost
            </label>
          </div>

          <div className="space-y-1.5 rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/65 p-2.5">
            <p className="font-mono text-[11px] font-bold uppercase text-[var(--color-ink-primary)]">
              3. Chunking Workbench ({chunks.length} total chunks)
            </p>
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
              <label className="flex items-center gap-1.5">
                <span>Words/Chunk: {chunkWords}</span>
                <input
                  type="range"
                  min={14}
                  max={44}
                  value={chunkWords}
                  onChange={(e) => {
                    const nextSize = Number(e.target.value);
                    setChunkWords(nextSize);
                    setOverlapWords((prev) => Math.min(prev, Math.max(0, nextSize - 4)));
                  }}
                />
              </label>
              <label className="flex items-center gap-1.5">
                <span>Overlap: {Math.min(overlapWords, Math.max(0, chunkWords - 4))}</span>
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, chunkWords - 4)}
                  value={Math.min(overlapWords, Math.max(0, chunkWords - 4))}
                  onChange={(e) => setOverlapWords(Number(e.target.value))}
                />
              </label>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Retrieved Chunks & Explanation" className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono text-xs font-bold uppercase text-[var(--color-teal-primary)]">
            Top Retrieved Chunks ({topThree.length} matched)
          </h3>
          {mode === 'technical' ? (
            <span className="font-mono text-[11px] font-bold text-[var(--color-sage-primary)]">
              {matchedGolden !== undefined
                ? `Query RR: ${queryReciprocalRank.toFixed(2)} (${firstHitIndex >= 0 ? `Rank #${firstHitIndex + 1}` : 'Miss'}) · `
                : ''}
              Golden Corpus MRR: {goldenCorpusMrr.toFixed(2)}
            </span>
          ) : null}
        </div>

        {topThree.length === 0 ? (
          <div className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] p-3 font-mono text-xs">
            No chunk met retrieval threshold for &quot;{query}&quot; — grounded assistant refuses instead of guessing.
          </div>
        ) : (
          <div className="space-y-2">
            {topThree.map((res, rankIdx) => (
              <article
                key={res.chunk.id}
                className="rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
                    #{rankIdx + 1} · {res.chunk.docTitle} ({res.chunk.id})
                  </span>
                  <span className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] px-2 py-0.5 font-mono text-[11px] font-semibold">
                    {mode === 'explore'
                      ? `Matched words: ${res.matchedTerms.join(', ') || 'concept similarity'}`
                      : `Final ${res.finalScore.toFixed(4)} (RRF ${res.rrfScore.toFixed(4)}) | BM25 ${res.keywordScore.toFixed(2)} | Cos ${res.vectorScore.toFixed(2)}`}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-primary)]">{res.chunk.text}</p>
                <p className="mt-1 font-mono text-[11px] text-[var(--color-ink-secondary)]">
                  Why selected:{' '}
                  {res.matchedConcepts.length > 0
                    ? `Aligned concepts [${res.matchedConcepts.join(', ')}]`
                    : 'Lexical term overlap'}
                  {res.rerankBoost > 0 ? ' + rerank multi-signal boost' : ''} (~{res.chunk.estimatedTokens} tokens)
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {mode === 'technical' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <section className="space-y-1.5">
            <label htmlFor="rag-custom-doc" className="block font-mono text-xs font-bold text-[var(--color-ink-primary)]">
              Optional Custom Document Snippet (Capped at 5,000 chars)
            </label>
            <textarea
              id="rag-custom-doc"
              rows={4}
              maxLength={MAX_CUSTOM_DOC_CHARS}
              value={customDocText}
              onChange={(e) => setCustomDocText(e.target.value)}
              placeholder="Paste sample engineering notes to chunk & index alongside built-in docs..."
              className="w-full rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-2 font-sans text-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-teal-primary)]"
            />
          </section>

          <section className="space-y-1.5">
            <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
              Assembled Context (&lt;verified_source&gt; Delimiter Framing)
            </p>
            <pre className="max-h-32 overflow-auto rounded-[4px] border border-[var(--color-border-strong)] bg-[#1B1D1B] p-2.5 font-mono text-[11px] text-[#F2EDE0]">
              {topThree.length > 0 ? buildGroundedContextXml(topThree) : '<!-- Empty calibrated retrieval context -->'}
            </pre>
          </section>
        </div>
      ) : (
        <section className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-sage-tint)]/75 p-3">
          <p className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
            Grounded Answer Summary (Simulated Local Synthesis):
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-primary)]">
            {topThree.length > 0
              ? `Based on retrieved evidence from ${topThree.map((t) => t.chunk.docTitle).join(', ')}: ${topThree[0]?.chunk.text}`
              : 'No matching local source chunks were retrieved for this query.'}
          </p>
        </section>
      )}
    </StudioChrome>
  );
}
