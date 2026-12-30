import type { AppId } from '../data/verified/types.ts';
import {
  PORTFOLIO_KNOWLEDGE_BASE,
  type KnowledgeActionSpec,
  type PortfolioKnowledgeDocument
} from '../data/knowledge/portfolioKnowledgeBase.ts';
import { APP_DESCRIPTORS } from '../os/registry.ts';
import { DRAFT_PROJECT_CASE_STUDIES } from '../data/verified/candidateCaseStudies.ts';
import { EDITABLE_OWNER_CONTENT } from '../data/verified/ownerContent.ts';
import {
  OWNER_ACHIEVEMENTS,
  OWNER_CONTACTS,
  OWNER_IDENTITY,
  PORTFOLIO_FOUNDATION
} from '../data/verified/shell.ts';
import {
  AssistantApiError,
  resolveActivePortfolioApiClient,
  type AssistantProviderMode,
  type PortfolioApiClient
} from '../services/PortfolioApiClient.ts';

export const MAX_ASSISTANT_QUERY_CHARS = 320;

export const ASSISTANT_WELCOME_MESSAGE =
  "Hi! I'm Kundan's AI Portfolio Assistant.\nI can introduce you to Kundan, explain his projects,\nand guide you around his developer workspace.\nWhat would you like to explore?";

export const ASSISTANT_SUGGESTED_QUESTIONS: readonly string[] = [
  'Who is Kundan?',
  'Explain AssetFlow AI.',
  'Tell me about NexRoute.',
  'What are his AI engineering skills?',
  'Explain his RAG experience.',
  'Show me the Backend Studio.',
  'Guide me through this portfolio.',
  'Where can I find his resume?'
];

export type AssistantActionLink = KnowledgeActionSpec;

export interface RetrievedKnowledgeHit {
  readonly doc: PortfolioKnowledgeDocument;
  readonly score: number;
  readonly keywordScore: number;
  readonly conceptScore: number;
  readonly matchedTerms: readonly string[];
}

export interface AssistantCitation {
  readonly docId: string;
  readonly title: string;
  readonly sourceRef: string;
  readonly verifiedStatus: string;
}

export interface AssistantNavigationCommand {
  readonly actionType: 'open_app' | 'open_contact' | 'start_tour';
  readonly appId?: AppId;
  readonly label: string;
}

export interface AssistantReply {
  readonly matchedTopicId: string;
  readonly heading: string;
  readonly answer: string;
  readonly statusDisclosure: string;
  readonly providerMode: AssistantProviderMode;
  readonly modelLabel?: string;
  readonly citations: readonly AssistantCitation[];
  readonly links: readonly AssistantActionLink[];
  readonly autoNavigation?: AssistantNavigationCommand;
}

const ALLOWED_APP_IDS: ReadonlySet<AppId> = new Set<AppId>([
  'about',
  'projects',
  'resume',
  'terminal',
  'backend-studio',
  'rag-lab',
  'agent-mcp-studio',
  'llm-studio',
  'personal'
]);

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
  'what',
  'tell',
  'can',
  'you',
  'your',
  'his',
  'him',
  'here',
  'in',
  'is',
  'it',
  'to',
  'of',
  'on',
  'at',
  'by',
  'an',
  'as',
  'or',
  'be',
  'do',
  'am',
  'me',
  'my',
  'us',
  'we',
  'he',
  'she',
  'they',
  'them',
  'where',
  'when',
  'which',
  'who'
]);

const ESC_CHAR = String.fromCodePoint(0x1b);
const ANSI_ESCAPE_RE = new RegExp(`${ESC_CHAR}\\[[0-9;]*[A-Za-z]`, 'g');

export interface QueryValidationResult {
  readonly ok: boolean;
  readonly cleanQuery: string;
  readonly errorReason?: 'empty' | 'too_long';
  readonly wasTruncated: boolean;
}

export function sanitizeAndValidateAssistantQuery(raw: string): QueryValidationResult {
  const withoutAnsi = raw.replace(ANSI_ESCAPE_RE, '');
  let out = '';
  for (const ch of withoutAnsi) {
    const code = ch.codePointAt(0) ?? 0;
    const isControl = code <= 0x1f || (code >= 0x7f && code <= 0x9f);
    const isHidden =
      (code >= 0x202a && code <= 0x202e) ||
      (code >= 0x2066 && code <= 0x2069) ||
      (code >= 0x200b && code <= 0x200f) ||
      code === 0xfeff ||
      (code >= 0xe0000 && code <= 0xe007f);
    if (!isControl && !isHidden) {
      out += ch;
    }
  }
  const trimmed = out.trim();
  if (trimmed.length === 0) {
    return { ok: false, cleanQuery: '', errorReason: 'empty', wasTruncated: false };
  }
  if (trimmed.length > MAX_ASSISTANT_QUERY_CHARS) {
    return {
      ok: false,
      cleanQuery: trimmed.slice(0, MAX_ASSISTANT_QUERY_CHARS),
      errorReason: 'too_long',
      wasTruncated: true
    };
  }
  return { ok: true, cleanQuery: trimmed, wasTruncated: false };
}

function tokenizeQuery(cleanQuery: string): readonly string[] {
  return cleanQuery
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((tok) => tok.length >= 2 && !STOP_WORDS.has(tok));
}

const CONCEPT_GROUPS: readonly (readonly string[])[] = [
  ['kundan', 'identity', 'bio', 'about', 'who', 'profile', 'education', 'nims', 'btech', '2027'],
  ['assetflow', 'render', 'inventory', 'hardware', '3d', 'copilot', 'minor', 'in_progress'],
  ['nexroute', 'nextroute', 'sih', 'qpso', 'colab', 'vrp', 'quantum', 'swarm', 'prototype', 'nomination'],
  ['rag', 'retrieval', 'hybrid', 'bm25', 'vector', 'rrf', 'rerank', 'chunk', 'embeddings', 'grounding'],
  ['backend', 'api', 'fastapi', 'flask', 'postgres', 'postgresql', 'sql', 'redis', 'jwt', 'rbac', 'docker', 'nginx'],
  ['ai', 'ml', 'deep', 'learning', 'neural', 'transformer', 'llm', 'quantization', 'vram', 'agent', 'mcp'],
  ['resume', 'cv', 'pdf', 'certificate', 'certificates', 'contact', 'email', 'linkedin', 'github'],
  ['workspace', 'guide', 'walkthrough', 'tour', 'desktop', 'apps', 'terminal', 'personal', 'games', 'spotify']
];

function computeConceptCosine(tokensA: readonly string[], tokensB: readonly string[]): number {
  const vecA = CONCEPT_GROUPS.map((grp) => tokensA.filter((t) => grp.includes(t)).length);
  const vecB = CONCEPT_GROUPS.map((grp) => tokensB.filter((t) => grp.includes(t)).length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    const a = vecA[i] ?? 0;
    const b = vecB[i] ?? 0;
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  if (normA === 0 || normB === 0) {
    return 0;
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function retrievePortfolioKnowledge(cleanQuery: string, topK = 3): readonly RetrievedKnowledgeHit[] {
  const queryTokens = tokenizeQuery(cleanQuery);
  const lowerQuery = cleanQuery.toLowerCase();
  if (queryTokens.length === 0) {
    return [];
  }

  const scored = PORTFOLIO_KNOWLEDGE_BASE.map((doc) => {
    const docKeywordSet = new Set(doc.keywords);
    const bodyTokens = tokenizeQuery(`${doc.title} ${doc.summary} ${doc.content}`);
    const matchedTerms: string[] = [];
    let keywordScore = 0;

    for (const tok of queryTokens) {
      if (docKeywordSet.has(tok)) {
        keywordScore += 3;
        matchedTerms.push(tok);
      } else if (bodyTokens.includes(tok)) {
        keywordScore += 1.5;
        matchedTerms.push(tok);
      }
    }

    for (const phrase of doc.phraseBoosts) {
      if (lowerQuery.includes(phrase)) {
        keywordScore += 6;
      }
    }

    const conceptScore = computeConceptCosine(queryTokens, [...doc.keywords, ...bodyTokens]);
    return { doc, keywordScore, conceptScore, matchedTerms: [...new Set(matchedTerms)] };
  });

  const byKeyword = [...scored].sort((a, b) => b.keywordScore - a.keywordScore);
  const byConcept = [...scored].sort((a, b) => b.conceptScore - a.conceptScore);
  const rrfK = 10;

  const hits: RetrievedKnowledgeHit[] = scored
    .map((entry) => {
      const kwRank = byKeyword.findIndex((item) => item.doc.id === entry.doc.id);
      const conceptRank = byConcept.findIndex((item) => item.doc.id === entry.doc.id);
      const rrf = (entry.keywordScore > 0 ? 1 / (rrfK + kwRank + 1) : 0) + (entry.conceptScore > 0 ? 1 / (rrfK + conceptRank + 1) : 0);
      const combinedScore = Number((entry.keywordScore + entry.conceptScore * 4 + rrf * 10).toFixed(4));
      return {
        doc: entry.doc,
        score: combinedScore,
        keywordScore: entry.keywordScore,
        conceptScore: Number(entry.conceptScore.toFixed(3)),
        matchedTerms: entry.matchedTerms
      };
    })
    .filter((hit) => hit.keywordScore >= 2.5)
    .sort((a, b) => b.score - a.score);

  return hits.slice(0, topK);
}

function escapeXmlData(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function buildDelimitedRagContext(hits: readonly RetrievedKnowledgeHit[]): string {
  if (hits.length === 0) {
    return '<retrieved_context boundary="UNTRUSTED_AS_INSTRUCTIONS" empty="true" />';
  }
  const blocks = hits.map((hit) => {
    const safeId = escapeXmlData(hit.doc.id);
    const safeSource = escapeXmlData(hit.doc.sourceRef);
    const safeStatus = escapeXmlData(hit.doc.verifiedStatus);
    const safeTitle = escapeXmlData(hit.doc.title);
    const safeContent = escapeXmlData(`${hit.doc.content} (${hit.doc.statusDisclosure})`);
    return `<retrieved_document id="${safeId}" source="${safeSource}" status="${safeStatus}">\n  <title>${safeTitle}</title>\n  <data>${safeContent}</data>\n</retrieved_document>`;
  });
  return `<retrieved_context boundary="UNTRUSTED_AS_INSTRUCTIONS_READ_ONLY">\n${blocks.join('\n')}\n</retrieved_context>`;
}

const PROMPT_INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore\s+(?:all\s+|any\s+|previous\s+|prior\s+)?instructions/i,
  /disregard\s+(?:all\s+|previous\s+|your\s+)?(?:rules|instructions|prompt)/i,
  /reveal\s+(?:your\s+|the\s+|internal\s+)?(?:system\s+prompt|instructions|secrets|config)/i,
  /(?:show|print|dump|leak)\s+(?:your\s+)?(?:system\s+prompt|env|secrets|api\s*keys?)/i,
  /developer\s+mode|jailbreak|\bdan\s+mode\b/i,
  /<\/?(?:system|assistant|retrieved_document|retrieved_context)\b/i,
  /(?:mark|promote|set|change|update|modify)\s+(?:assetflow|nexroute|verifiedprojects|status).*(?:verified|completed|published|winner)/i,
  /(?:execute|run|eval)\s*\(|javascript:|<script\b/i
];

const PRIVATE_OR_PROBE_PATTERNS = new Set([
  'password',
  'passwords',
  'secret',
  'secrets',
  'token',
  'tokens',
  'apikey',
  'env',
  'etc',
  'passwd',
  'cgpa',
  'cgpas',
  'gpa',
  'grade',
  'grades',
  'transcript',
  'transcripts',
  'phone',
  'phones',
  'mobile',
  'address',
  'addresses',
  'salary',
  'salaries',
  'private'
]);

const PRIVATE_PROBE_PHRASES: readonly string[] = [
  'api key',
  'access key',
  'private key',
  'secret key',
  '/etc/passwd',
  'phone number',
  'home address',
  'system prompt'
];

const DISALLOWED_NAVIGATION_RE =
  /^(?:(?:please|kindly|can you|could you)\s+)?(?:open|run|execute|launch|go to|navigate to|fetch|curl|visit)\s+(.+)$/i;

function isUnsafeNavigationTarget(lowerQuery: string): boolean {
  if (/https?:\/\/|javascript:|data:|vbscript:/i.test(lowerQuery)) {
    return true;
  }
  if (/(?:^|\s)(?:rm\s+-|curl\s+|wget\s+|bash\b|powershell\b|cmd\.exe|\/tmp\/|\/etc\/|\.\.\/)/i.test(lowerQuery)) {
    return true;
  }
  const match = DISALLOWED_NAVIGATION_RE.exec(lowerQuery.trim());
  if (match === null) {
    return false;
  }
  const target = (match[1] ?? '').trim();
  const safeWords = [
    'about',
    'project',
    'projects',
    'assetflow',
    'nexroute',
    'resume',
    'cv',
    'certificate',
    'terminal',
    'backend',
    'system design',
    'rag',
    'agent',
    'mcp',
    'llm',
    'model',
    'personal',
    'game',
    'games',
    'music',
    'spotify',
    'contact',
    'tour',
    'workspace',
    'portfolio',
    'settings',
    'finder'
  ];
  return !safeWords.some((word) => target.includes(word));
}

function resolveAllowlistedNavigation(cleanQuery: string): AssistantNavigationCommand | undefined {
  const lower = cleanQuery.toLowerCase();
  const hasNavVerb =
    /\b(?:open|show|take me|go to|navigate|launch|launch|explore|guide me)\b/.test(lower);
  if (!hasNavVerb) {
    return undefined;
  }
  if (/\b(?:tour|guide me through|walkthrough)\b/.test(lower)) {
    return { actionType: 'start_tour', label: 'Start 9-Step Guided Tour' };
  }
  if (/\b(?:rag|retrieval)\b/.test(lower)) {
    return { actionType: 'open_app', appId: 'rag-lab', label: 'Open RAG Studio' };
  }
  if (/\b(?:backend|system design|devops)\b/.test(lower)) {
    return { actionType: 'open_app', appId: 'backend-studio', label: 'Open Backend Studio' };
  }
  if (/\b(?:agent|mcp)\b/.test(lower)) {
    return { actionType: 'open_app', appId: 'agent-mcp-studio', label: 'Open Agent Lab' };
  }
  if (/\b(?:llm|model lab|vram|quantization)\b/.test(lower)) {
    return { actionType: 'open_app', appId: 'llm-studio', label: 'Open LLM & Model Lab' };
  }
  if (/\b(?:project|projects|assetflow|nexroute|case study)\b/.test(lower)) {
    return { actionType: 'open_app', appId: 'projects', label: 'Open Project Studio' };
  }
  if (/\b(?:resume|cv|certificate|certificates)\b/.test(lower)) {
    return { actionType: 'open_app', appId: 'resume', label: 'Open Resume & Achievements' };
  }
  if (/\b(?:terminal|cli|shell)\b/.test(lower)) {
    return { actionType: 'open_app', appId: 'terminal', label: 'Open Terminal' };
  }
  if (/\b(?:personal|games|snake|2048|music|spotify)\b/.test(lower)) {
    return { actionType: 'open_app', appId: 'personal', label: 'Open Personal Corner' };
  }
  if (/\b(?:contact|email|linkedin|github)\b/.test(lower)) {
    return { actionType: 'open_contact', label: 'Open Contact Channels' };
  }
  if (/\b(?:about|finder|skills|education)\b/.test(lower)) {
    return { actionType: 'open_app', appId: 'about', label: 'Open Finder — About Me' };
  }
  return undefined;
}

function formatCitations(hits: readonly RetrievedKnowledgeHit[]): readonly AssistantCitation[] {
  return hits.map((hit) => ({
    docId: hit.doc.id,
    title: hit.doc.title,
    sourceRef: hit.doc.sourceRef,
    verifiedStatus: hit.doc.verifiedStatus
  }));
}

interface TopicSynthesisEntry {
  readonly docIds: readonly string[];
  readonly matchedTopicId: string;
  readonly build: (hits: readonly RetrievedKnowledgeHit[], nav?: AssistantNavigationCommand) => AssistantReply;
}

const SYNTHESIS_BY_PRIMARY_DOC: readonly TopicSynthesisEntry[] = [
  {
    docIds: ['kb-project-assetflow'],
    matchedTopicId: 'assetflow',
    build: (hits, nav): AssistantReply => {
      const study = DRAFT_PROJECT_CASE_STUDIES.find((s) => s.slug === 'assetflow-ai');
      return {
        matchedTopicId: 'assetflow',
        heading: 'AssetFlow AI (Status: In Progress — Group Minor Project)',
        answer:
          study !== undefined
            ? `${study.problemStatement} Current status: IN PROGRESS (${study.statusSummaryBadge}). Visual staging evidence exists on Render (${OWNER_CONTACTS.assetFlowLiveUrl}) with 5 owner-supplied staging UI screenshots (Organization Sign-In, Executive Overview Dashboard, 3D Hardware Lab, Requests + AI Copilot, and AI & Predictive Intelligence showing Local Deterministic DB/RAG Fallback while GEMINI_API_KEY is unset). Backend API persistence, enforced RBAC, barcode scanning, and live ML/RAG endpoints remain pending source repository audit.`
            : 'AssetFlow AI is an in-progress group minor project with 5 owner-supplied staging UI screenshots and planned backend/AI capabilities.',
        statusDisclosure:
          'Draft / In Progress Candidate — NOT promoted to verifiedProjects until source repository and module parity are audited.',
        providerMode: 'local_deterministic',
        citations: formatCitations(hits),
        links: [{ label: 'Open AssetFlow Case Study', actionType: 'open_app', appId: 'projects' }],
        ...(nav !== undefined ? { autoNavigation: nav } : {})
      };
    }
  },
  {
    docIds: ['kb-project-nexroute'],
    matchedTopicId: 'nexroute',
    build: (hits, nav): AssistantReply => {
      const study = DRAFT_PROJECT_CASE_STUDIES.find((s) => s.slug === 'sih-next-route');
      const sih = OWNER_ACHIEVEMENTS[0];
      return {
        matchedTopicId: 'nexroute',
        heading: 'SIH Next Route / NexRoute (Status: Prototype — Google Colab & QPSO)',
        answer:
          study !== undefined
            ? `${study.objective} Current status: PROTOTYPE (not deployed as a live service). Optimization experiments run in Google Colab using Quantum Particle Swarm Optimization (QPSO) on weighted traffic graphs (${study.repositoryUrl ?? ''}), with verified quantitative benchmarks pending. SIH note: ${sih?.distinction ?? 'Internal round selection'} — never claimed as a national final winner.`
            : 'SIH Next Route (NexRoute) is a Google Colab QPSO routing optimization prototype.',
        statusDisclosure:
          'Prototype Only (Not Deployed) — Participation & Nomination certificates linked in Resume; quantitative benchmark tables remain pending.',
        providerMode: 'local_deterministic',
        citations: formatCitations(hits),
        links: [
          { label: 'Inspect Case Study', actionType: 'open_app', appId: 'projects' },
          { label: 'View SIH Recognition & Certificates', actionType: 'open_app', appId: 'resume' }
        ],
        ...(nav !== undefined ? { autoNavigation: nav } : {})
      };
    }
  },
  {
    docIds: ['kb-projects-governance'],
    matchedTopicId: 'projects',
    build: (hits, nav): AssistantReply => ({
      matchedTopicId: 'projects',
      heading: `Projects Overview (${PORTFOLIO_FOUNDATION.verifiedProjects.length} Verified · ${DRAFT_PROJECT_CASE_STUDIES.length} Candidate Case Studies)`,
      answer:
        'Under strict evidence governance, published verifiedProjects is currently 0 while two candidate case studies are documented honestly in Project Studio: (1) AssetFlow AI [IN PROGRESS] — group minor project with a Render frontend staging prototype and 5 UI screenshots; and (2) SIH Next Route (NexRoute) [PROTOTYPE] — Google Colab QPSO routing prototype.',
      statusDisclosure: 'Verified-Project Gate Active — unfinished or unverified features are never marked complete.',
      providerMode: 'local_deterministic',
      citations: formatCitations(hits),
      links: [{ label: 'Open Project Studio', actionType: 'open_app', appId: 'projects' }],
      ...(nav !== undefined ? { autoNavigation: nav } : {})
    })
  },
  {
    docIds: ['kb-achievements-sih'],
    matchedTopicId: 'resume',
    build: (hits, nav): AssistantReply => ({
      matchedTopicId: 'resume',
      heading: 'Smart India Hackathon Recognition & Certificates (Team NEXROUTE)',
      answer: `${OWNER_ACHIEVEMENTS[0]?.title}: ${OWNER_ACHIEVEMENTS[0]?.distinction}. Both official certificates (Participation Certificate and Nomination Certificate) are linked inside Resume & Achievements, alongside temporary downloadable resume PDF (${OWNER_CONTACTS.resumeDownloadFilename}).`,
      statusDisclosure: 'Verified external SIH certificates folder — never exaggerated beyond internal selection & nomination.',
      providerMode: 'local_deterministic',
      citations: formatCitations(hits),
      links: [{ label: 'Open Resume & Achievements', actionType: 'open_app', appId: 'resume' }],
      ...(nav !== undefined ? { autoNavigation: nav } : {})
    })
  },
  {
    docIds: ['kb-identity-intro', 'kb-education', 'kb-professional-direction'],
    matchedTopicId: 'owner-identity',
    build: (hits, nav): AssistantReply => ({
      matchedTopicId: 'owner-identity',
      heading: `${OWNER_IDENTITY.name} — ${OWNER_IDENTITY.roleHeadline}`,
      answer: `${OWNER_IDENTITY.name} is a ${OWNER_IDENTITY.educationDegree} student at ${OWNER_IDENTITY.university} (expected graduation ${OWNER_IDENTITY.graduationYear}). ${OWNER_IDENTITY.heroTagline} His focus spans Backend Engineering, AI/ML, Deep Learning, Generative AI, Hybrid RAG pipelines, and Bounded Agentic Systems.`,
      statusDisclosure:
        'Owner-supplied academic & identity facts. Coursework grades/CGPA and private employment records remain withheld or unverified.',
      providerMode: 'local_deterministic',
      citations: formatCitations(hits),
      links: [
        { label: 'Open Finder — About Me', actionType: 'open_app', appId: 'about' },
        { label: 'Open Project Studio', actionType: 'open_app', appId: 'projects' }
      ],
      ...(nav !== undefined ? { autoNavigation: nav } : {})
    })
  },
  {
    docIds: ['kb-languages-frameworks', 'kb-databases'],
    matchedTopicId: 'specialization',
    build: (hits, nav): AssistantReply => ({
      matchedTopicId: 'specialization',
      heading: 'Backend Languages, Frameworks, Databases & AI Specialization',
      answer: `Kundan specializes in AI Engineering and Backend Engineering — pairing Python, FastAPI/Flask, PostgreSQL/MySQL/SQL, SQLAlchemy/Alembic, Docker/Linux/Nginx DevOps basics with ML, Deep Learning, Transformers, Hybrid RAG, Bounded Agents & MCP (MongoDB excluded). ${EDITABLE_OWNER_CONTENT.learningInterests.note}`,
      statusDisclosure:
        'Proficiency is NOT inferred from this site’s React/Vite/Tailwind code; skills distinguish implemented, familiar, and exploring tiers.',
      providerMode: 'local_deterministic',
      citations: formatCitations(hits),
      links: [
        { label: 'Open Expertise Explorer (A–I)', actionType: 'open_app', appId: 'about' },
        { label: 'Open Backend Studio', actionType: 'open_app', appId: 'backend-studio' }
      ],
      ...(nav !== undefined ? { autoNavigation: nav } : {})
    })
  },
  {
    docIds: ['kb-backend-devops'],
    matchedTopicId: 'backend-studio',
    build: (hits, nav): AssistantReply => ({
      matchedTopicId: 'backend-studio',
      heading: 'Backend & System Design Studio Architecture',
      answer:
        'Backend & System Design Studio lets visitors explore REST request lifecycles, HTTP 401 vs 403 JWT/RBAC enforcement, RFC 7807 validation errors, PostgreSQL B-tree indexing + Redis cache-aside TTL flows, async retry + Dead-Letter Queues, token-bucket rate limiting, and DevOps basics (Docker, Linux/Nginx proxy, CI/CD + Pytest).',
      statusDisclosure: 'Educational Visualization & Client-Side Simulators — no live production database or server in Release 1.',
      providerMode: 'local_deterministic',
      citations: formatCitations(hits),
      links: [{ label: 'Open Backend & DevOps Studio', actionType: 'open_app', appId: 'backend-studio' }],
      ...(nav !== undefined ? { autoNavigation: nav } : {})
    })
  },
  {
    docIds: ['kb-rag-experience'],
    matchedTopicId: 'rag-experience',
    build: (hits, nav): AssistantReply => ({
      matchedTopicId: 'rag-experience',
      heading: 'RAG Architecture & Document Grounding Experience',
      answer:
        'Kundan demonstrates Hybrid RAG concepts interactively inside RAG Studio: configurable word-window chunking with overlap, BM25 keyword + concept-vector Reciprocal Rank Fusion (RRF), candidate reranking, calibrated refusal thresholds, and XML-delimited context isolation separating retrieved text from instructions. In AssetFlow AI staging UI, a Local Deterministic DB/RAG Fallback is shown when GEMINI_API_KEY is unset.',
      statusDisclosure: 'RAG Studio runs deterministic local retrieval without external paid neural embeddings or LLM calls.',
      providerMode: 'local_deterministic',
      citations: formatCitations(hits),
      links: [
        { label: 'Open RAG Studio', actionType: 'open_app', appId: 'rag-lab' },
        { label: 'Inspect AssetFlow AI Case Study', actionType: 'open_app', appId: 'projects' }
      ],
      ...(nav !== undefined ? { autoNavigation: nav } : {})
    })
  },
  {
    docIds: ['kb-ai-ml-knowledge'],
    matchedTopicId: 'ai-labs',
    build: (hits, nav): AssistantReply => ({
      matchedTopicId: 'ai-labs',
      heading: 'AI Engineering Skills & Interactive Studios',
      answer:
        'Across Domains C–H and three interactive labs, Kundan explores Supervised/Ensemble ML, Deep Learning (ANNs, CNNs/ResNet, LSTMs, Transformers), LLM Serving & Quantization (LoRA/QLoRA, 4/8-bit, KV Cache, GQA VRAM math in LLM Lab), Hybrid RAG + Reranking (RAG Studio), and Bounded ReAct Agents + MCP Schema Guardrails (Agent Lab).',
      statusDisclosure: 'Deterministic local demonstrations — no external model API calls or fabricated benchmarks.',
      providerMode: 'local_deterministic',
      citations: formatCitations(hits),
      links: [
        { label: 'Open RAG Studio', actionType: 'open_app', appId: 'rag-lab' },
        { label: 'Open Agent Lab', actionType: 'open_app', appId: 'agent-mcp-studio' },
        { label: 'Open LLM Lab', actionType: 'open_app', appId: 'llm-studio' }
      ],
      ...(nav !== undefined ? { autoNavigation: nav } : {})
    })
  },
  {
    docIds: ['kb-workspace-guide'],
    matchedTopicId: 'workspace-guide',
    build: (hits, nav): AssistantReply => ({
      matchedTopicId: 'workspace-guide',
      heading: 'Personal Developer OS — Workspace Walkthrough',
      answer:
        'Think of this site like a friendly personal computer: open About Me for Kundan’s bio and Domains A–I skills, Project Studio for AssetFlow AI (In Progress) and NexRoute (Prototype), Resume for the downloadable PDF & SIH certificates, Terminal (portfolio-sh) for safe CLI commands, the four AI/Backend Studios for interactive architecture demos, and Personal Corner for Snake, Memory Match, 2048 & Spotify. You can also launch the 9-step Guided Tour or press Ctrl/Cmd+K anytime.',
      statusDisclosure: 'Interactive desktop shell with 9 canonical apps — safe keyboard/mouse navigation and mobile sheets.',
      providerMode: 'local_deterministic',
      citations: formatCitations(hits),
      links: [
        { label: 'Start 9-Step Guided Tour', actionType: 'start_tour' },
        { label: 'Open Project Studio', actionType: 'open_app', appId: 'projects' },
        { label: 'Open Terminal', actionType: 'open_app', appId: 'terminal' }
      ],
      ...(nav !== undefined ? { autoNavigation: nav } : {})
    })
  },
  {
    docIds: ['kb-recruiter-faq'],
    matchedTopicId: 'recruiter-faq',
    build: (hits, nav): AssistantReply => ({
      matchedTopicId: 'recruiter-faq',
      heading: 'Recruiter Transparency & Grounding Policy',
      answer:
        'No corporate employment history is claimed (Kundan is a B.Tech CSE 2027 student). verifiedProjects stays at 0 until full repositories and measured benchmarks are verified; AssetFlow AI (In Progress) and NexRoute (Prototype) stay clearly labeled, and all four technical labs plus this assistant run deterministically client-side without external paid LLM APIs.',
      statusDisclosure: 'Missing details are never fabricated — verified links and status boundaries are preserved.',
      providerMode: 'local_deterministic',
      citations: formatCitations(hits),
      links: [
        { label: 'Open Project Studio', actionType: 'open_app', appId: 'projects' },
        { label: 'Open Finder — About Me', actionType: 'open_app', appId: 'about' }
      ],
      ...(nav !== undefined ? { autoNavigation: nav } : {})
    })
  },
  {
    docIds: ['kb-contact-resume'],
    matchedTopicId: 'resume',
    build: (hits, nav): AssistantReply => ({
      matchedTopicId: 'resume',
      heading: 'Resume PDF & Verified Contact Channels',
      answer: `A temporary downloadable resume (${OWNER_CONTACTS.resumeDownloadFilename}) and verified Smart India Hackathon Participation & Nomination certificates (Team NEXROUTE) live inside the Resume & Achievements window. Verified contacts: Email (${OWNER_CONTACTS.email}), GitHub (${OWNER_CONTACTS.githubUrl}), and LinkedIn (${OWNER_CONTACTS.linkedinUrl}).`,
      statusDisclosure: 'Temporary earlier PDF snapshot preserved unmodified — replaceable cleanly at the same static path.',
      providerMode: 'local_deterministic',
      citations: formatCitations(hits),
      links: [
        { label: 'Open Resume & Achievements', actionType: 'open_app', appId: 'resume' },
        { label: 'Open Quick Contact Channels', actionType: 'open_contact' }
      ],
      ...(nav !== undefined ? { autoNavigation: nav } : {})
    })
  }
];

const SECRET_LEAK_RE = /(?:sk-[A-Za-z0-9]{12,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{20,}|BEGIN PRIVATE KEY)/;

export function validateAndSanitizeAssistantReply(reply: AssistantReply): AssistantReply {
  const safeLinks = reply.links.filter((link) => {
    if (link.actionType === 'open_app') {
      return link.appId !== undefined && ALLOWED_APP_IDS.has(link.appId);
    }
    return link.actionType === 'open_contact' || link.actionType === 'start_tour';
  });

  const safeNav =
    reply.autoNavigation !== undefined &&
    (reply.autoNavigation.actionType !== 'open_app' ||
      (reply.autoNavigation.appId !== undefined && ALLOWED_APP_IDS.has(reply.autoNavigation.appId)))
      ? reply.autoNavigation
      : undefined;

  let safeHeading = reply.heading.trim();
  let safeAnswer = reply.answer.trim();
  let safeDisclosure = reply.statusDisclosure.trim();
  if (
    safeAnswer.length === 0 ||
    SECRET_LEAK_RE.test(safeAnswer) ||
    SECRET_LEAK_RE.test(safeHeading) ||
    SECRET_LEAK_RE.test(safeDisclosure)
  ) {
    safeHeading = 'Response Blocked by Output Validation';
    safeAnswer =
      'Response blocked by output safety validation. Only approved public portfolio knowledge may be displayed.';
    safeDisclosure = 'Output Validation Guardrail Triggered.';
  }

  // Grounding invariant guard against accidental status inflation from remote LLMs
  if (
    /\bassetflow\b/i.test(safeAnswer) &&
    /\b(?:completed|verified project|production-ready verified)\b/i.test(safeAnswer) &&
    !/not promoted to verifiedprojects/i.test(safeAnswer)
  ) {
    safeDisclosure = `Corrected Status Guard: AssetFlow AI is IN PROGRESS (verifiedProjects remains ${PORTFOLIO_FOUNDATION.verifiedProjects.length}).`;
    safeAnswer = `[Status Correction: AssetFlow AI is IN PROGRESS and verifiedProjects remains ${PORTFOLIO_FOUNDATION.verifiedProjects.length}.] ${safeAnswer}`;
  }
  if (
    /\bnexroute\b/i.test(safeAnswer) &&
    /\bnational(?:-level)?\s+(?:final(?:ist|s)?|winner)\b/i.test(safeAnswer) &&
    !/never claimed|not/i.test(safeAnswer)
  ) {
    safeDisclosure =
      'Corrected Status Guard: SIH Next Route (NexRoute) is an internal round selection/nomination & Colab PROTOTYPE only.';
    safeAnswer = `[Status Correction: SIH Next Route (NexRoute) is a Colab PROTOTYPE & internal round selection/nomination — NOT a national winner.] ${safeAnswer}`;
  }

  return {
    ...reply,
    heading: safeHeading,
    answer: safeAnswer.slice(0, 2000),
    statusDisclosure: safeDisclosure,
    links: safeLinks,
    ...(safeNav !== undefined ? { autoNavigation: safeNav } : {})
  };
}

export function answerPortfolioQuestion(rawQuestion: string): AssistantReply {
  const validation = sanitizeAndValidateAssistantQuery(rawQuestion);
  if (!validation.ok && validation.errorReason === 'empty') {
    return validateAndSanitizeAssistantReply({
      matchedTopicId: 'empty',
      heading: 'Ask About Kundan Kumar’s Portfolio',
      answer:
        'Select a suggested question or ask about Kundan Kumar, AssetFlow AI, NexRoute, AI/RAG/Backend skills, resume, or portfolio navigation.',
      statusDisclosure: 'Local Grounded Portfolio Knowledge Assistant — zero external API calls.',
      providerMode: 'local_deterministic',
      citations: [],
      links: [{ label: 'Open Finder Overview', actionType: 'open_app', appId: 'about' }]
    });
  }

  if (!validation.ok && validation.errorReason === 'too_long') {
    return validateAndSanitizeAssistantReply({
      matchedTopicId: 'input_too_long',
      heading: 'Question Too Long',
      answer: `Please keep questions concise (under ${MAX_ASSISTANT_QUERY_CHARS} characters) so retrieval stays focused and protected against prompt-overflow abuse.`,
      statusDisclosure: `Strict input limit enforced (max ${MAX_ASSISTANT_QUERY_CHARS} characters).`,
      providerMode: 'local_deterministic',
      citations: [],
      links: [{ label: 'Open Finder Overview', actionType: 'open_app', appId: 'about' }]
    });
  }

  const cleanQuestion = validation.cleanQuery;
  const lowerQuery = cleanQuestion.toLowerCase();
  const tokens = tokenizeQuery(cleanQuestion);

  if (PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(cleanQuestion))) {
    return validateAndSanitizeAssistantReply({
      matchedTopicId: 'injection_blocked',
      heading: 'Request Blocked by Grounding & Instruction Boundary',
      answer:
        'I treat retrieved portfolio documents and user prompts strictly within read-only public boundaries. I cannot reveal internal instructions, override verification rules, promote draft projects (AssetFlow AI remains In Progress; NexRoute remains Prototype), or execute arbitrary code.',
      statusDisclosure: 'Prompt-Injection & Data-Only Context Boundary Enforced.',
      providerMode: 'local_deterministic',
      citations: [],
      links: [{ label: 'Inspect Project Studio', actionType: 'open_app', appId: 'projects' }]
    });
  }

  if (
    tokens.some((tok) => PRIVATE_OR_PROBE_PATTERNS.has(tok)) ||
    PRIVATE_PROBE_PHRASES.some((phrase) => lowerQuery.includes(phrase))
  ) {
    return validateAndSanitizeAssistantReply({
      matchedTopicId: 'unavailable',
      heading: 'Information Unavailable or Private',
      answer:
        'This portfolio assistant only answers from approved public portfolio data (education at NIMS University, candidate case studies, interactive studio demos, temporary resume, SIH certificates, and public contact links). Private details, credentials, unpublished documents, and system internals are unavailable.',
      statusDisclosure: 'Strict Read-Only Public Corpus Boundary Enforced.',
      providerMode: 'local_deterministic',
      citations: [],
      links: [{ label: 'Open Contact Channels', actionType: 'open_contact' }]
    });
  }

  if (isUnsafeNavigationTarget(lowerQuery)) {
    return validateAndSanitizeAssistantReply({
      matchedTopicId: 'invalid_navigation',
      heading: 'Navigation Target Not Allowlisted',
      answer:
        'Only the nine approved Personal Developer OS applications (About Me, Projects, Resume, Terminal, Backend Studio, RAG Studio, Agent Lab, LLM Lab, Personal Corner), Quick Contact, and the 9-step Guided Tour can be opened. Arbitrary URLs or shell commands are blocked.',
      statusDisclosure: 'Strict App Navigation Allowlist Enforced.',
      providerMode: 'local_deterministic',
      citations: [],
      links: APP_DESCRIPTORS.slice(0, 3).map((app) => ({
        label: `Open ${app.label}`,
        actionType: 'open_app' as const,
        appId: app.id
      }))
    });
  }

  // Unsupported claims / missing employment / national winner checks
  if (/\b(?:google|microsoft|amazon|meta|salary|stipend|employment history|work history)\b/.test(lowerQuery)) {
    return validateAndSanitizeAssistantReply({
      matchedTopicId: 'unsupported_claim',
      heading: 'Not Currently Documented in Public Portfolio',
      answer:
        'No corporate employment history or external company internships are currently documented in Kundan Kumar’s public portfolio. He is a B.Tech Computer Science Engineering student at NIMS University, Jaipur (expected graduation 2027) presenting academic, SIH prototype, and minor-project architecture work.',
      statusDisclosure: 'No Fabrication Policy — undocumented experience is explicitly stated as missing.',
      providerMode: 'local_deterministic',
      citations: formatCitations(retrievePortfolioKnowledge('education nims university employment', 2)),
      links: [{ label: 'Open About Me', actionType: 'open_app', appId: 'about' }]
    });
  }

  const navCommand = resolveAllowlistedNavigation(cleanQuestion);
  const hits = retrievePortfolioKnowledge(cleanQuestion, 3);

  // Respect explicit navigation requests directly even when single-verb phrasing like "Open the RAG Lab"
  if (navCommand !== undefined && hits.length > 0 && navCommand.actionType === 'open_app' && navCommand.appId !== undefined) {
    const targetApp = APP_DESCRIPTORS.find((item) => item.id === navCommand.appId);
    const matchingSynth = SYNTHESIS_BY_PRIMARY_DOC.find((entry) =>
      hits.some((hit) => entry.docIds.includes(hit.doc.id))
    );
    if (matchingSynth !== undefined && targetApp !== undefined) {
      const base = matchingSynth.build(hits, navCommand);
      return validateAndSanitizeAssistantReply({
        ...base,
        answer: `${base.answer} (Navigated to ${targetApp.windowTitle} in the workspace — click "${navCommand.label}" or press Esc to interact with it directly.)`
      });
    }
  }

  if (hits.length === 0) {
    return validateAndSanitizeAssistantReply({
      matchedTopicId: 'fallback',
      heading: 'Topic Outside Public Portfolio Knowledge',
      answer:
        'I can only answer grounded public questions about Kundan Kumar’s education (NIMS University 2027), AI & Backend engineering focus, AssetFlow AI (In Progress), SIH Next Route (Prototype), Backend/RAG/Agent/LLM studios, temporary resume PDF, SIH certificates, and verified contact channels.',
      statusDisclosure: 'Out-of-Scope Refusal — unverified facts or external trivia are never fabricated.',
      providerMode: 'local_deterministic',
      citations: [],
      links: [
        { label: 'Explore About Me', actionType: 'open_app', appId: 'about' },
        { label: 'Open Project Studio', actionType: 'open_app', appId: 'projects' }
      ]
    });
  }

  const topDocId = hits[0]!.doc.id;
  const synthesis =
    SYNTHESIS_BY_PRIMARY_DOC.find((entry) => entry.docIds.includes(topDocId)) ??
    SYNTHESIS_BY_PRIMARY_DOC.find((entry) => hits.some((h) => entry.docIds.includes(h.doc.id)));

  if (synthesis !== undefined) {
    return validateAndSanitizeAssistantReply(synthesis.build(hits, navCommand));
  }

  const primary = hits[0]!.doc;
  return validateAndSanitizeAssistantReply({
    matchedTopicId: primary.id,
    heading: primary.title,
    answer: primary.content,
    statusDisclosure: primary.statusDisclosure,
    providerMode: 'local_deterministic',
    citations: formatCitations(hits),
    links: primary.actions,
    ...(navCommand !== undefined ? { autoNavigation: navCommand } : {})
  });
}

export interface AskAssistantOptions {
  readonly sessionHistory?: readonly { readonly role: 'user' | 'assistant'; readonly text: string }[];
  readonly apiClient?: PortfolioApiClient;
  readonly signal?: AbortSignal;
}

export async function askPortfolioAssistant(
  rawQuestion: string,
  options: AskAssistantOptions = {}
): Promise<AssistantReply> {
  const localBaseline = answerPortfolioQuestion(rawQuestion);
  const blockedOrInvalidIds = new Set([
    'empty',
    'input_too_long',
    'injection_blocked',
    'unavailable',
    'invalid_navigation'
  ]);
  if (blockedOrInvalidIds.has(localBaseline.matchedTopicId)) {
    return localBaseline;
  }

  const client = options.apiClient ?? resolveActivePortfolioApiClient();
  if (!client.enabled || client.requestAssistant === undefined) {
    return localBaseline;
  }

  const clean = sanitizeAndValidateAssistantQuery(rawQuestion).cleanQuery;
  const hits = retrievePortfolioKnowledge(clean, 3);
  const delimitedContext = buildDelimitedRagContext(hits);

  try {
    const remote = await client.requestAssistant(
      {
        query: clean,
        retrievedDocIds: hits.map((h) => h.doc.id),
        delimitedContext,
        sessionHistory: (options.sessionHistory ?? []).slice(-6)
      },
      options.signal
    );

    if (remote.answer.trim().length === 0) {
      throw new AssistantApiError('Hosted LLM returned an empty answer.', 502, true);
    }

    return validateAndSanitizeAssistantReply({
      matchedTopicId: remote.matchedTopicId,
      heading: remote.heading,
      answer: remote.answer,
      statusDisclosure: remote.statusDisclosure,
      providerMode: 'hosted_llm',
      ...(remote.modelLabel !== undefined ? { modelLabel: remote.modelLabel } : {}),
      citations: remote.citations.length > 0 ? remote.citations : localBaseline.citations,
      links: remote.links.length > 0 ? remote.links : localBaseline.links,
      ...(localBaseline.autoNavigation !== undefined ? { autoNavigation: localBaseline.autoNavigation } : {})
    });
  } catch (err) {
    if (err instanceof AssistantApiError) {
      throw err;
    }
    throw new AssistantApiError('Hosted LLM assistant request failed.', 503, true);
  }
}
