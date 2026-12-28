export const MAX_CUSTOM_DOC_CHARS = 5000;
export const MAX_RAG_QUERY_CHARS = 200;

export interface RagSourceDoc {
  readonly id: string;
  readonly title: string;
  readonly content: string;
}

export interface RagChunk {
  readonly id: string;
  readonly docId: string;
  readonly docTitle: string;
  readonly text: string;
  readonly wordCount: number;
  readonly estimatedTokens: number;
}

export type RetrievalMode = 'hybrid' | 'keyword' | 'vector';

export interface RankedChunkResult {
  readonly chunk: RagChunk;
  readonly keywordScore: number;
  readonly vectorScore: number;
  readonly rrfScore: number;
  readonly rerankBoost: number;
  readonly finalScore: number;
  readonly matchedTerms: readonly string[];
  readonly matchedConcepts: readonly string[];
}

export interface GoldenSampleQuery {
  readonly id: string;
  readonly query: string;
  readonly expectedDocId: string;
}

export const SAMPLE_RAG_CORPUS: readonly RagSourceDoc[] = [
  {
    id: 'doc-hybrid',
    title: 'Hybrid Search & Reranking',
    content:
      'Hybrid retrieval merges keyword search with dense vector embeddings using Reciprocal Rank Fusion (RRF). Keyword BM25 excels at exact identifiers, acronyms, and error codes, while vector similarity captures synonyms and paraphrase meaning. A reranker then rescores top candidates carefully.'
  },
  {
    id: 'doc-chunking',
    title: 'Document Chunking & Overlap',
    content:
      'Long documents are split into smaller text chunks before embedding so retrieval pinpoints relevant paragraphs cleanly. Adding modest overlap prevents sentences or definitions from being cut in half across neighboring boundaries while avoiding excessive redundant storage.'
  },
  {
    id: 'doc-backend',
    title: 'Redis Caching & Postgres Indexing',
    content:
      'Fast backend APIs combine PostgreSQL B-tree indexes for selective equality lookups with Redis cache-aside reads backed by short TTL expiration. When underlying database records mutate, explicit key invalidation keeps stale cache responses short-lived.'
  },
  {
    id: 'doc-auth',
    title: 'API Security, JWT & RBAC Boundaries',
    content:
      'Every protected backend route validates request payloads strictly via schema validators, verifies cryptographic JWT signatures server-side, and enforces role-based access control at the object boundary rather than trusting frontend button visibility.'
  },
  {
    id: 'doc-llm',
    title: 'Grounded Context Assembly & Refusal',
    content:
      'Retrieved chunks are wrapped inside strict delimiters before prompt assembly so untrusted document text is separated from system instructions. When cosine similarity falls below a calibrated threshold, grounded assistants cite missing evidence honestly rather than guessing.'
  }
];

export const SAMPLE_RAG_QUERIES: readonly GoldenSampleQuery[] = [
  {
    id: 'q-hybrid',
    query: 'How does hybrid search combine keywords and embeddings?',
    expectedDocId: 'doc-hybrid'
  },
  {
    id: 'q-chunk',
    query: 'Why split documents into chunks with overlap?',
    expectedDocId: 'doc-chunking'
  },
  {
    id: 'q-cache',
    query: 'How do Redis TTL caching and Postgres indexes speed up APIs?',
    expectedDocId: 'doc-backend'
  },
  {
    id: 'q-sec',
    query: 'How are JWT authentication and RBAC enforced securely?',
    expectedDocId: 'doc-auth'
  }
];

const STOP_WORDS = new Set<string>([
  'the',
  'and',
  'for',
  'are',
  'with',
  'that',
  'this',
  'from',
  'into',
  'how',
  'does',
  'why',
  'when',
  'than',
  'what'
]);

const CONCEPT_AXES: readonly { readonly name: string; readonly terms: readonly string[] }[] = [
  { name: 'retrieval', terms: ['hybrid', 'search', 'retrieval', 'rerank', 'reranker', 'bm25', 'rrf', 'keyword', 'rank'] },
  { name: 'embeddings', terms: ['vector', 'embedding', 'embeddings', 'cosine', 'similarity', 'semantic', 'synonym', 'meaning'] },
  { name: 'chunking', terms: ['chunk', 'chunks', 'chunking', 'split', 'overlap', 'boundary', 'boundaries', 'paragraph', 'size'] },
  { name: 'caching', terms: ['redis', 'cache', 'caching', 'ttl', 'invalidation', 'stale', 'fast', 'speed', 'latency'] },
  { name: 'database', terms: ['postgres', 'postgresql', 'database', 'index', 'indexes', 'indexing', 'lookup', 'btree', 'records'] },
  { name: 'security', terms: ['jwt', 'rbac', 'auth', 'security', 'permission', 'permissions', 'token', 'validate', 'boundary'] },
  { name: 'grounding', terms: ['ground', 'grounded', 'cite', 'evidence', 'delimiter', 'delimiters', 'untrusted', 'hallucination', 'refusal'] },
  { name: 'api', terms: ['api', 'apis', 'backend', 'route', 'request', 'schema', 'server'] }
];

function stripControlsAndBidi(raw: string): string {
  let out = '';
  for (const ch of raw) {
    const code = ch.codePointAt(0) ?? 0;
    const isCtrl = (code <= 0x1f && code !== 0x0a) || (code >= 0x7f && code <= 0x9f);
    const isBidiOrInvisible =
      (code >= 0x202a && code <= 0x202e) ||
      (code >= 0x2066 && code <= 0x2069) ||
      (code >= 0x200b && code <= 0x200f) ||
      code === 0xfeff ||
      (code >= 0xe0000 && code <= 0xe007f);
    if (!isCtrl && !isBidiOrInvisible) {
      out += ch;
    }
  }
  return out.slice(0, MAX_CUSTOM_DOC_CHARS);
}

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((tok) => tok.length >= 2 && !STOP_WORDS.has(tok));
}

function buildConceptVector(tokens: readonly string[]): readonly number[] {
  return CONCEPT_AXES.map((axis) => {
    let hits = 0;
    for (const token of tokens) {
      if (axis.terms.includes(token)) {
        hits += 1;
      }
    }
    return hits;
  });
}

function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    const va = a[i] ?? 0;
    const vb = b[i] ?? 0;
    dot += va * vb;
    magA += va * va;
    magB += vb * vb;
  }
  if (magA === 0 || magB === 0) {
    return 0;
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

export function chunkDocuments(
  docs: readonly RagSourceDoc[],
  chunkWords = 24,
  overlapWords = 6
): readonly RagChunk[] {
  const safeSize = Math.max(10, Math.min(60, Math.round(Number.isFinite(chunkWords) ? chunkWords : 24)));
  const safeOverlap = Math.max(0, Math.min(safeSize - 4, Math.round(Number.isFinite(overlapWords) ? overlapWords : 6)));
  const stride = Math.max(4, safeSize - safeOverlap);

  const chunks: RagChunk[] = [];
  for (const doc of docs) {
    const cleanText = stripControlsAndBidi(doc.content).trim();
    if (cleanText.length === 0) {
      continue;
    }
    const words = cleanText.split(/\s+/);
    let idx = 0;
    let chunkNum = 1;
    while (idx < words.length) {
      const slice = words.slice(idx, idx + safeSize);
      const text = slice.join(' ');
      chunks.push({
        id: `${doc.id}_c${chunkNum}`,
        docId: doc.id,
        docTitle: doc.title,
        text,
        wordCount: slice.length,
        estimatedTokens: Math.max(1, Math.round(slice.length * 1.33))
      });
      if (idx + safeSize >= words.length) {
        break;
      }
      idx += stride;
      chunkNum += 1;
    }
  }
  return chunks;
}

export function runLocalRagRetrieval(
  rawQuery: string,
  chunks: readonly RagChunk[],
  mode: RetrievalMode = 'hybrid',
  applyRerank = true
): readonly RankedChunkResult[] {
  const cleanQuery = stripControlsAndBidi(rawQuery).slice(0, MAX_RAG_QUERY_CHARS);
  const queryTokens = tokenizeWords(cleanQuery);
  const queryTokenSet = new Set(queryTokens);
  const queryVec = buildConceptVector(queryTokens);

  if (chunks.length === 0 || queryTokens.length === 0) {
    return [];
  }

  // Document frequency for deterministic BM25-lite weighting
  const df = new Map<string, number>();
  const chunkTokensList = chunks.map((chunk) => {
    const tokens = tokenizeWords(chunk.text);
    const unique = new Set(tokens);
    for (const term of unique) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
    return tokens;
  });

  const scored = chunks.map((chunk, i) => {
    const tokens = chunkTokensList[i] ?? [];
    const matchedTerms: string[] = [];
    let keywordScore = 0;

    for (const qTerm of queryTokenSet) {
      const tf = tokens.filter((t) => t === qTerm).length;
      if (tf > 0) {
        matchedTerms.push(qTerm);
        const docFreq = df.get(qTerm) ?? 1;
        const idf = Math.log(1 + (chunks.length - docFreq + 0.5) / (docFreq + 0.5));
        keywordScore += idf * ((tf * 2.2) / (tf + 1.2));
      }
    }

    const chunkVec = buildConceptVector(tokens);
    const vectorScore = cosineSimilarity(queryVec, chunkVec);
    const matchedConcepts = CONCEPT_AXES.filter(
      (_, axisIdx) => (queryVec[axisIdx] ?? 0) > 0 && (chunkVec[axisIdx] ?? 0) > 0
    ).map((axis) => axis.name);

    return {
      chunk,
      keywordScore,
      vectorScore,
      matchedTerms,
      matchedConcepts
    };
  });

  // Tied competition ranking so equal scores receive identical RRF ranks independent of doc order
  const buildTiedRankMap = (sortedScores: readonly { readonly id: string; readonly score: number }[]): Map<string, number> => {
    const rankMap = new Map<string, number>();
    let currentRank = 1;
    for (let idx = 0; idx < sortedScores.length; idx++) {
      const entry = sortedScores[idx]!;
      if (idx > 0 && Math.abs(entry.score - sortedScores[idx - 1]!.score) > 1e-12) {
        currentRank = idx + 1;
      }
      rankMap.set(entry.id, currentRank);
    }
    return rankMap;
  };

  const byKeyword = [...scored]
    .map((item) => ({ id: item.chunk.id, score: item.keywordScore }))
    .sort((a, b) => b.score - a.score);
  const byVector = [...scored]
    .map((item) => ({ id: item.chunk.id, score: item.vectorScore }))
    .sort((a, b) => b.score - a.score);
  const kwRankMap = buildTiedRankMap(byKeyword);
  const vecRankMap = buildTiedRankMap(byVector);

  const RRF_K = 60;
  const fused: RankedChunkResult[] = scored.map((entry) => {
    const kwRank = kwRankMap.get(entry.chunk.id) ?? chunks.length;
    const vecRank = vecRankMap.get(entry.chunk.id) ?? chunks.length;
    const kwRrf = entry.keywordScore > 0 ? 1 / (RRF_K + kwRank) : 0;
    const vecRrf = entry.vectorScore > 0 ? 1 / (RRF_K + vecRank) : 0;

    const rrfScore =
      mode === 'keyword' ? kwRrf : mode === 'vector' ? vecRrf : kwRrf + vecRrf;

    const qualifiesRerank =
      rrfScore > 0 &&
      (mode === 'keyword'
        ? entry.matchedTerms.length >= 2
        : mode === 'vector'
          ? entry.matchedConcepts.length >= 2
          : entry.matchedTerms.length >= 2 && entry.matchedConcepts.length >= 1);

    const rerankBoost = applyRerank && qualifiesRerank ? 0.008 : 0;
    const finalScore = rrfScore + rerankBoost;

    return {
      chunk: entry.chunk,
      keywordScore: entry.keywordScore,
      vectorScore: entry.vectorScore,
      rrfScore,
      rerankBoost,
      finalScore,
      matchedTerms: entry.matchedTerms,
      matchedConcepts: entry.matchedConcepts
    };
  });

  return fused.sort((a, b) => b.finalScore - a.finalScore);
}

function escapeXmlContent(raw: string): string {
  return raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function buildGroundedContextXml(topResults: readonly RankedChunkResult[]): string {
  return topResults
    .map(
      (res) =>
        `<verified_source id="${escapeXmlContent(res.chunk.id)}" doc="${escapeXmlContent(res.chunk.docTitle)}">\n  ${escapeXmlContent(res.chunk.text)}\n</verified_source>`
    )
    .join('\n');
}
