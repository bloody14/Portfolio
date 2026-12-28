export interface ModelArchPreset {
  readonly id: string;
  readonly name: string;
  readonly totalParamsB: number;
  readonly unquantizedHeadParamsB: number;
  readonly headWeightMode: 'untied' | 'tied';
  readonly layers: number;
  readonly kvHeads: number;
  readonly headDim: number;
  readonly architectureNote: string;
}

export const MODEL_PRESETS: readonly ModelArchPreset[] = [
  {
    id: 'llama-3.1-8b',
    name: 'Llama-3.1-8B (GQA)',
    totalParamsB: 8.03,
    unquantizedHeadParamsB: 1.05,
    headWeightMode: 'untied',
    layers: 32,
    kvHeads: 8,
    headDim: 128,
    architectureNote: 'Grouped-Query Attention (32 Q heads sharing 8 KV heads; 128K vocab untied embed/head).'
  },
  {
    id: 'qwen-2.5-7b',
    name: 'Qwen2.5-7B (GQA)',
    totalParamsB: 7.61,
    unquantizedHeadParamsB: 1.09,
    headWeightMode: 'untied',
    layers: 28,
    kvHeads: 4,
    headDim: 128,
    architectureNote: 'Lean 4 KV heads significantly reduce long-context KV cache RAM.'
  },
  {
    id: 'gemma-2-9b',
    name: 'Gemma-2-9B (Wide Head Dim)',
    totalParamsB: 9.24,
    unquantizedHeadParamsB: 0.92,
    headWeightMode: 'tied',
    layers: 42,
    kvHeads: 8,
    headDim: 256,
    architectureNote: 'Demonstrates explicit head_dim=256 (wider than naive hidden/heads) & tied embeddings.'
  },
  {
    id: 'llama-3.3-70b',
    name: 'Llama-3.3-70B (GQA)',
    totalParamsB: 70.6,
    unquantizedHeadParamsB: 2.1,
    headWeightMode: 'untied',
    layers: 80,
    kvHeads: 8,
    headDim: 128,
    architectureNote: 'Frontier dense weights; quantization halves multi-GPU RAM requirement.'
  }
];

export type WeightQuantFormat = 'fp16' | 'fp8' | 'int4_g128' | 'gguf_q4_k_m';
export type KvPrecisionFormat = 'fp16' | 'fp8';

const WEIGHT_BPW: Readonly<Record<WeightQuantFormat, { readonly label: string; readonly bpw: number }>> = {
  fp16: { label: 'FP16 / BF16 (16.0 bpw)', bpw: 16.0 },
  fp8: { label: 'FP8 / INT8 (8.0 bpw)', bpw: 8.0 },
  int4_g128: { label: 'INT4 g128 (4.125 bpw)', bpw: 4 + 16 / 128 },
  gguf_q4_k_m: { label: 'GGUF Q4_K_M (~4.85 bpw)', bpw: 4.85 }
};

export const WEIGHT_FORMAT_OPTIONS = WEIGHT_BPW;

export interface VramEstimateInput {
  readonly totalParamsB: number;
  readonly unquantizedHeadParamsB?: number;
  readonly keepHeadFp16?: boolean;
  readonly layers: number;
  readonly kvHeads: number;
  readonly headDim: number;
  readonly batchSize: number;
  readonly seqLength: number;
  readonly weightFormat: WeightQuantFormat;
  readonly kvFormat: KvPrecisionFormat;
}

export interface VramEstimateResult {
  readonly exactWeightsGiB: number;
  readonly exactKvCacheGiB: number;
  readonly estimatedReserveGiB: number;
  readonly totalEstimatedGiB: number;
  readonly recommendedGpuTier: string;
}

const GIB = 1024 ** 3;

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

export function estimateLlmVram(input: VramEstimateInput): VramEstimateResult {
  const safeParams = Math.max(0.5, Math.min(400, finiteOr(input.totalParamsB, 8))) * 1e9;
  const safeUnquantizedHead =
    input.keepHeadFp16 === true
      ? Math.min(safeParams * 0.4, Math.max(0, finiteOr(input.unquantizedHeadParamsB ?? 0, 0) * 1e9))
      : 0;
  const safeQuantParams = safeParams - safeUnquantizedHead;
  const safeLayers = Math.max(1, Math.min(160, Math.round(finiteOr(input.layers, 32))));
  const safeKvHeads = Math.max(1, Math.min(128, Math.round(finiteOr(input.kvHeads, 8))));
  const safeHeadDim = Math.max(32, Math.min(512, Math.round(finiteOr(input.headDim, 128))));
  const safeBatch = Math.max(1, Math.min(64, Math.round(finiteOr(input.batchSize, 1))));
  const safeSeq = Math.max(256, Math.min(131072, Math.round(finiteOr(input.seqLength, 4096))));

  const weightBpw = Object.hasOwn(WEIGHT_BPW, input.weightFormat) ? WEIGHT_BPW[input.weightFormat].bpw : 16.0;
  const kvBits = input.kvFormat === 'fp8' ? 8 : 16;

  // Exact Formulas per FEATURE_SPECIFICATION Section 4.5
  const weightBytes = safeQuantParams * (weightBpw / 8) + safeUnquantizedHead * (16 / 8);
  const kvBytes =
    2 * safeLayers * safeKvHeads * safeHeadDim * safeBatch * safeSeq * (kvBits / 8);

  const exactWeightsGiB = weightBytes / GIB;
  const exactKvCacheGiB = kvBytes / GIB;

  // Disclosed Estimated Runtime Reserves (CUDA context 0.50 GiB + prefill workspace + 5% allocator slack)
  const cudaContextGiB = 0.5;
  const prefillActivationGiB = Math.min(2.5, (safeSeq / 4096) * safeBatch * 0.18);
  const rawSubtotal = exactWeightsGiB + exactKvCacheGiB + cudaContextGiB + prefillActivationGiB;
  const allocatorSlackGiB = rawSubtotal * 0.05;

  const estimatedReserveGiB = cudaContextGiB + prefillActivationGiB + allocatorSlackGiB;
  const totalEstimatedGiB = exactWeightsGiB + exactKvCacheGiB + estimatedReserveGiB;

  const recommendedGpuTier =
    totalEstimatedGiB <= 7.5
      ? '8 GB GPU (Single Consumer)'
      : totalEstimatedGiB <= 15
        ? '16 GB GPU (T4 / RTX 4080)'
        : totalEstimatedGiB <= 22.5
          ? '24 GB GPU (RTX 3090/4090 / A10G)'
          : totalEstimatedGiB <= 45
            ? '48 GB GPU (L40S / A6000)'
            : totalEstimatedGiB <= 76
              ? '80 GB GPU (A100 / H100)'
              : 'Multi-GPU Tensor Parallel (>80 GB)';

  return {
    exactWeightsGiB,
    exactKvCacheGiB,
    estimatedReserveGiB,
    totalEstimatedGiB,
    recommendedGpuTier
  };
}

export function approximateTokens(rawText: string): readonly string[] {
  const capped = rawText.slice(0, 500);
  if (capped.trim().length === 0) {
    return [];
  }
  const tokens: string[] = [];
  const rawParts = capped.match(/[A-Za-z]+|\d+|[^\sA-Za-z\d]/g) ?? [];
  for (const part of rawParts) {
    if (part.length <= 5) {
      tokens.push(part);
    } else {
      // Split longer words into illustrative subword pieces (~4 chars each)
      for (let i = 0; i < part.length; i += 4) {
        tokens.push(part.slice(i, i + 4));
      }
    }
  }
  return tokens;
}
