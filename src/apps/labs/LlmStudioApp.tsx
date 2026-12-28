import { useMemo, useState } from 'react';
import {
  MODEL_PRESETS,
  WEIGHT_FORMAT_OPTIONS,
  approximateTokens,
  estimateLlmVram,
  type KvPrecisionFormat,
  type WeightQuantFormat
} from '../../lib/vramCalculator.ts';
import type { AppId } from '../../data/verified/types.ts';
import { StudioChrome, type StudioMode } from './StudioChrome.tsx';

export interface LlmStudioAppProps {
  readonly onOpenApp?: ((id: AppId) => void) | undefined;
}

const TOKEN_BADGE_COLORS = [
  'bg-[var(--color-teal-tint)]',
  'bg-[var(--color-ochre-tint)]',
  'bg-[var(--color-sage-tint)]',
  'bg-[var(--color-surface-beige)]'
] as const;

const ATTENTION_SAMPLE_SENTENCE = ['The', 'fast', 'API', 'reads', 'cached', 'keys'] as const;
// Pre-masked causal self-attention rows: j > i is -inf before softmax so each unmasked row sums to 1.00
const ATTENTION_WEIGHTS: Readonly<Record<number, readonly number[]>> = {
  0: [1.0, 0, 0, 0, 0, 0],
  1: [0.35, 0.65, 0, 0, 0, 0],
  2: [0.09, 0.37, 0.54, 0, 0, 0],
  3: [0.04, 0.11, 0.62, 0.23, 0, 0],
  4: [0.03, 0.12, 0.29, 0.34, 0.22, 0],
  5: [0.03, 0.05, 0.24, 0.14, 0.44, 0.10]
};

export function LlmStudioApp({ onOpenApp }: LlmStudioAppProps) {
  const [mode, setMode] = useState<StudioMode>('explore');
  const [tokenInput, setTokenInput] = useState<string>(
    'Quantization compresses 16-bit neural weights into 4-bit blocks safely.'
  );
  const [focusedTokenIdx, setFocusedTokenIdx] = useState<number>(4);

  const [presetId, setPresetId] = useState<string>(MODEL_PRESETS[0]!.id);
  const [weightFormat, setWeightFormat] = useState<WeightQuantFormat>('fp8');
  const [kvFormat, setKvFormat] = useState<KvPrecisionFormat>('fp16');
  const [keepHeadFp16, setKeepHeadFp16] = useState<boolean>(true);
  const [batchSize, setBatchSize] = useState<number>(1);
  const [seqLength, setSeqLength] = useState<number>(8192);

  const preset = MODEL_PRESETS.find((p) => p.id === presetId) ?? MODEL_PRESETS[0]!;
  const tokens = useMemo(() => approximateTokens(tokenInput), [tokenInput]);

  const vram = useMemo(
    () =>
      estimateLlmVram({
        totalParamsB: preset.totalParamsB,
        unquantizedHeadParamsB: preset.unquantizedHeadParamsB,
        keepHeadFp16,
        layers: preset.layers,
        kvHeads: preset.kvHeads,
        headDim: preset.headDim,
        batchSize,
        seqLength,
        weightFormat,
        kvFormat
      }),
    [preset, keepHeadFp16, batchSize, seqLength, weightFormat, kvFormat]
  );

  const attentionRow = ATTENTION_WEIGHTS[focusedTokenIdx] ?? ATTENTION_WEIGHTS[4]!;

  return (
    <StudioChrome
      title="LLM & Model Lab — Tokenization, Attention, Quantization & VRAM"
      integrityNote="Working Local Math + Educational Visualizations (Zero Fabricated GPU Benchmarks)"
      mode={mode}
      onChangeMode={setMode}
      onOpenApp={onOpenApp}
    >
      <section
        aria-label="Interactive Tokenizer & Context Window"
        className="space-y-2.5 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono text-xs font-bold uppercase text-[var(--color-teal-primary)]">
            1. Tokenization & Context Window Workbench
          </h3>
          <span className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">
            Illustrative Subword Count: {tokens.length} tokens
          </span>
        </div>

        <p className="text-xs text-[var(--color-ink-secondary)]">
          {mode === 'explore'
            ? 'Language models read text in small word fragments called tokens. Context length is how many tokens fit on the model desk at once.'
            : 'Illustrative BPE-like subword splitting (actual BPE varies by vocabulary size such as 128K Tiktoken/SentencePiece).'}
        </p>

        <label htmlFor="llm-token-input" className="sr-only">
          Sample sentence for tokenization
        </label>
        <input
          id="llm-token-input"
          type="text"
          maxLength={500}
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value)}
          className="w-full rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/60 px-3 py-1.5 font-sans text-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-teal-primary)]"
        />

        <div className="flex flex-wrap gap-1">
          {tokens.map((tok, i) => (
            <span
              key={`${tok}-${String(i)}`}
              className={`rounded-[3px] border border-[var(--color-border-strong)]/45 px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                TOKEN_BADGE_COLORS[i % TOKEN_BADGE_COLORS.length]
              }`}
            >
              {tok}
            </span>
          ))}
        </div>
      </section>

      <section
        aria-label="Transformer Architecture & Attention"
        className="space-y-2.5 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/65 p-3.5"
      >
        <h3 className="font-mono text-xs font-bold uppercase text-[var(--color-teal-primary)]">
          2. Transformer Pipeline & Causal Self-Attention Focus
        </h3>
        <p className="text-xs text-[var(--color-ink-primary)]">
          {mode === 'explore'
            ? 'Click any word below to see how Attention links each new word back to relevant earlier words:'
            : 'Causal mask (j <= i) prevents peeking ahead. Grouped-Query Attention shares K/V projections across multiple Q heads.'}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {ATTENTION_SAMPLE_SENTENCE.map((word, idx) => (
            <button
              key={word}
              type="button"
              onClick={() => setFocusedTokenIdx(idx)}
              aria-pressed={focusedTokenIdx === idx}
              className={`rounded-[4px] border px-2.5 py-1 font-mono text-xs font-bold ${
                focusedTokenIdx === idx
                  ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] shadow-[1px_1px_0px_#2B2723]'
                  : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)]'
              }`}
            >
              {word}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {ATTENTION_SAMPLE_SENTENCE.map((word, idx) => {
            const weight = idx <= focusedTokenIdx ? (attentionRow[idx] ?? 0) : 0;
            return (
              <div
                key={`wt-${word}`}
                className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-2 text-center"
              >
                <span className="block font-mono text-[11px] font-bold">{word}</span>
                <span className="mt-1 block font-mono text-[11px] text-[var(--color-teal-primary)]">
                  {idx <= focusedTokenIdx ? `${Math.round(weight * 100)}%` : 'Masked'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section
        aria-label="Architecture-Aware GPU Memory & Quantization Calculator"
        className="space-y-3 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono text-xs font-bold uppercase text-[var(--color-teal-primary)]">
            3. Quantization & GPU VRAM Calculator
          </h3>
          <span className="rounded-full border border-[var(--color-border-strong)] bg-[var(--color-sage-tint)] px-2.5 py-0.5 font-mono text-[11px] font-bold">
            {vram.recommendedGpuTier}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {MODEL_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPresetId(item.id)}
              aria-pressed={item.id === preset.id}
              className={`rounded-[4px] border px-2.5 py-1 font-mono text-xs font-semibold ${
                item.id === preset.id
                  ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] shadow-[1px_1px_0px_#2B2723]'
                  : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        <p className="text-xs text-[var(--color-ink-secondary)]">
          {preset.totalParamsB}B params · {preset.layers} layers · {preset.kvHeads} KV heads · head_dim{' '}
          {preset.headDim} — {preset.architectureNote}
        </p>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 font-mono text-xs">
            <span className="block font-bold">Weight Quantization</span>
            <select
              value={weightFormat}
              onChange={(e) => setWeightFormat(e.target.value as WeightQuantFormat)}
              className="w-full rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-2 py-1.5"
            >
              {Object.entries(WEIGHT_FORMAT_OPTIONS).map(([key, meta]) => (
                <option key={key} value={key}>
                  {meta.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 font-mono text-xs">
            <span className="block font-bold">KV Cache Precision</span>
            <select
              value={kvFormat}
              onChange={(e) => setKvFormat(e.target.value as KvPrecisionFormat)}
              className="w-full rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-2 py-1.5"
            >
              <option value="fp16">FP16 / BF16 (16-bit)</option>
              <option value="fp8">FP8 (8-bit quantized KV)</option>
            </select>
          </label>

          <label className="space-y-1 font-mono text-xs">
            <span className="block font-bold">Context Length: {seqLength.toLocaleString()}</span>
            <input
              type="range"
              min={1024}
              max={65536}
              step={1024}
              value={seqLength}
              onChange={(e) => setSeqLength(Number(e.target.value))}
              className="w-full"
            />
          </label>

          <label className="space-y-1 font-mono text-xs">
            <span className="block font-bold">Batch Size (Users): {batchSize}</span>
            <input
              type="range"
              min={1}
              max={16}
              value={batchSize}
              onChange={(e) => setBatchSize(Number(e.target.value))}
              className="w-full"
            />
          </label>
        </div>

        <label className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
          <input
            type="checkbox"
            checked={keepHeadFp16}
            onChange={(e) => setKeepHeadFp16(e.target.checked)}
          />
          Keep {preset.headWeightMode === 'tied' ? 'tied embed_tokens' : 'untied embed_tokens & lm_head'} in FP16 (~
          {preset.unquantizedHeadParamsB}B unquantized params; INT4 g128 assumes symmetric scaling)
        </label>

        <div className="grid gap-2 sm:grid-cols-4">
          <div className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/75 p-2.5">
            <span className="block font-mono text-[10px] font-bold uppercase text-[var(--color-teal-primary)]">
              Exact Formula · Weights
            </span>
            <span className="mt-1 block font-mono text-sm font-bold text-[var(--color-ink-primary)]">
              {vram.exactWeightsGiB.toFixed(2)} GiB
            </span>
          </div>
          <div className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/75 p-2.5">
            <span className="block font-mono text-[10px] font-bold uppercase text-[var(--color-teal-primary)]">
              Exact Formula · KV Cache
            </span>
            <span className="mt-1 block font-mono text-sm font-bold text-[var(--color-ink-primary)]">
              {vram.exactKvCacheGiB.toFixed(2)} GiB
            </span>
          </div>
          <div className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/75 p-2.5">
            <span className="block font-mono text-[10px] font-bold uppercase text-[var(--color-ink-secondary)]">
              Est. Runtime Reserve
            </span>
            <span className="mt-1 block font-mono text-sm font-bold text-[var(--color-ink-primary)]">
              {vram.estimatedReserveGiB.toFixed(2)} GiB
            </span>
          </div>
          <div className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] p-2.5">
            <span className="block font-mono text-[10px] font-bold uppercase text-[var(--color-ink-primary)]">
              Total Est. VRAM
            </span>
            <span className="mt-1 block font-mono text-sm font-bold text-[var(--color-ink-primary)]">
              {vram.totalEstimatedGiB.toFixed(2)} GiB
            </span>
          </div>
        </div>

        <p className="font-mono text-[11px] leading-snug text-[var(--color-ink-secondary)]">
          Reserve formula: 0.50 GiB CUDA context + min(2.5, (S/4096)×B×0.18) GiB prefill workspace + 5% allocator slack.
          {mode === 'technical'
            ? ' Prefill computes prompt KV tensors in parallel (compute-bound, affects TTFT); Decode streams all weights + KV cache from HBM (bandwidth-bound, affects TPOT).'
            : ' Prefill reads your prompt at once; Decode streams generated words one at a time.'}
        </p>
      </section>
    </StudioChrome>
  );
}
