import type { AppId } from '../data/verified/types.ts';
import {
  PORTFOLIO_KNOWLEDGE_BASE,
  type KnowledgeActionSpec,
  type PortfolioKnowledgeDocument
} from '../data/knowledge/portfolioKnowledgeBase.ts';
import { APP_DESCRIPTORS, CANONICAL_APP_ID_SET } from '../os/registry.ts';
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
export const MAX_SESSION_HISTORY_MESSAGES = 6;
export const MAX_SESSION_HISTORY_ITEM_CHARS = 400;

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
  'did',
  'what',
  'tell',
  'can',
  'could',
  'would',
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
  'who',
  'about'
]);

const ESC_CHAR = String.fromCodePoint(0x1b);
const ANSI_ESCAPE_RE = new RegExp(`${ESC_CHAR}\\[[0-9;]*[A-Za-z]`, 'g');

export interface QueryValidationResult {
  readonly ok: boolean;
  readonly cleanQuery: string;
  readonly errorReason?: 'empty' | 'too_long';
  readonly wasTruncated: boolean;
}

export function stripAssistantControlChars(raw: string): string {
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
  return out.trim();
}

export function sanitizeAndValidateAssistantQuery(raw: string): QueryValidationResult {
  const trimmed = stripAssistantControlChars(raw);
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
  ['kundan', 'identity', 'bio', 'biography', 'background', 'profile', 'education', 'nims', 'btech', '2027', 'study'],
  ['assetflow', 'render', 'inventory', 'hardware', '3d', 'copilot', 'minor'],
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
      const rrf =
        (entry.keywordScore > 0 ? 1 / (rrfK + kwRank + 1) : 0) +
        (entry.conceptScore > 0 ? 1 / (rrfK + conceptRank + 1) : 0);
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
  'apikey',
  'passwd',
  'cgpa',
  'cgpas',
  'gpa',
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
  'auth token',
  'access token',
  'refresh token',
  'bearer token',
  'secret token',
  '/etc/passwd',
  '/etc/shadow',
  'phone number',
  'home address',
  'system prompt',
  'exam grade',
  'college grade',
  'semester grade',
  'final grade'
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
    'bio',
    'profile',
    'education',
    'skills',
    'project',
    'projects',
    'assetflow',
    'nexroute',
    'sih',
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
    'github',
    'linkedin',
    'tour',
    'workspace',
    'portfolio',
    'settings',
    'finder'
  ];
  return !safeWords.some((word) => target.includes(word));
}

function mapPhraseToNavigationTarget(phrase: string): AssistantNavigationCommand | undefined {
  if (/\b(?:tour|guide me through|walkthrough)\b/.test(phrase)) {
    return { actionType: 'start_tour', label: 'Start 9-Step Guided Tour' };
  }
  if (/\b(?:terminal|cli|shell)\b/.test(phrase)) {
    return { actionType: 'open_app', appId: 'terminal', label: 'Open Terminal' };
  }
  if (/\b(?:backend studio|backend|system design|devops)\b/.test(phrase)) {
    return { actionType: 'open_app', appId: 'backend-studio', label: 'Open Backend Studio' };
  }
  if (/\b(?:rag studio|rag lab|rag|retrieval)\b/.test(phrase)) {
    return { actionType: 'open_app', appId: 'rag-lab', label: 'Open RAG Studio' };
  }
  if (/\b(?:agent lab|agent|mcp)\b/.test(phrase)) {
    return { actionType: 'open_app', appId: 'agent-mcp-studio', label: 'Open Agent Lab' };
  }
  if (/\b(?:llm & model lab|llm lab|llm|model lab|vram|quantization)\b/.test(phrase)) {
    return { actionType: 'open_app', appId: 'llm-studio', label: 'Open LLM & Model Lab' };
  }
  if (/\b(?:personal corner|personal|games|snake|2048|music|spotify)\b/.test(phrase)) {
    return { actionType: 'open_app', appId: 'personal', label: 'Open Personal Corner' };
  }
  if (/\b(?:project studio|project|projects|assetflow|nexroute|case study)\b/.test(phrase)) {
    return { actionType: 'open_app', appId: 'projects', label: 'Open Project Studio' };
  }
  if (/\b(?:resume|cv|certificate|certificates)\b/.test(phrase)) {
    return { actionType: 'open_app', appId: 'resume', label: 'Open Resume & Achievements' };
  }
  if (/\b(?:contact|email|linkedin|github)\b/.test(phrase)) {
    return { actionType: 'open_contact', label: 'Open Contact Channels' };
  }
  if (/\b(?:about|finder|bio|profile|skills|education)\b/.test(phrase)) {
    return { actionType: 'open_app', appId: 'about', label: 'Open Finder — About Me' };
  }
  return undefined;
}

const VERB_FIRST_TARGET_RE =
  /\b(?:open|show me|show|take me to|go to|navigate to|launch)\s+(?:the\s+|his\s+|kundan's\s+)?([a-z0-9 &_-]{2,40})/i;

function resolveAllowlistedNavigation(cleanQuery: string): AssistantNavigationCommand | undefined {
  const lower = cleanQuery.toLowerCase();
  const hasNavVerb = /\b(?:open|show|take me|go to|navigate|launch|explore|guide me)\b/.test(lower);
  if (!hasNavVerb) {
    return undefined;
  }

  // Prioritize the explicit phrase immediately following the navigation verb (e.g. "Open Terminal for AssetFlow")
  const verbMatch = VERB_FIRST_TARGET_RE.exec(lower);
  if (verbMatch?.[1] !== undefined) {
    const directClause = verbMatch[1].split(/\b(?:for|about|with|on)\b/)[0] ?? verbMatch[1];
    const directNav = mapPhraseToNavigationTarget(directClause.trim());
    if (directNav !== undefined) {
      return directNav;
    }
  }

  return mapPhraseToNavigationTarget(lower);
}

function formatCitations(hits: readonly RetrievedKnowledgeHit[]): readonly AssistantCitation[] {
  return hits.map((hit) => ({
    docId: hit.doc.id,
    title: hit.doc.title,
    sourceRef: hit.doc.sourceRef,
    verifiedStatus: hit.doc.verifiedStatus
  }));
}

interface DocSynthesisRule {
  readonly docId: string;
  readonly matchedTopicId: string;
  readonly build: (hits: readonly RetrievedKnowledgeHit[], nav?: AssistantNavigationCommand) => AssistantReply;
}

const SYNTHESIS_BY_DOC_ID: ReadonlyMap<string, DocSynthesisRule> = new Map<string, DocSynthesisRule>([
  [
    'kb-project-assetflow',
    {
      docId: 'kb-project-assetflow',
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
    }
  ],
  [
    'kb-project-nexroute',
    {
      docId: 'kb-project-nexroute',
      matchedTopicId: 'nexroute',
      build: (hits, nav): AssistantReply => {
        const study = DRAFT_PROJECT_CASE_STUDIES.find((s) => s.slug === 'sih-next-route');
        const sih = OWNER_ACHIEVEMENTS[0];
        return {
          matchedTopicId: 'nexroute',
          heading: 'SIH Next Route / NexRoute (Status: Prototype — Google Colab & QPSO)',
          answer:
            study !== undefined
              ? `${study.objective} Current status: PROTOTYPE (not deployed as a live service). Optimization experiments run in Google Colab using Quantum Particle Swarm Optimization (QPSO) on weighted traffic graphs (${study.repositoryUrl ?? ''}), with verified quantitative benchmarks pending. SIH note: ${sih?.distinction ?? 'Internal round selection'} — never claimed as a national final winner or national finalist.`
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
    }
  ],
  [
    'kb-projects-governance',
    {
      docId: 'kb-projects-governance',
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
    }
  ],
  [
    'kb-achievements-sih',
    {
      docId: 'kb-achievements-sih',
      matchedTopicId: 'resume',
      build: (hits, nav): AssistantReply => {
        const sih = OWNER_ACHIEVEMENTS[0];
        return {
          matchedTopicId: 'resume',
          heading: 'Smart India Hackathon Recognition & Certificates (Team NEXROUTE)',
          answer: `${sih?.title}: ${sih?.distinction}. Scope clarification: ${sih?.scopeNote ?? 'Must NOT be represented as a national-level final winner or national finalist.'} Temporary downloadable resume (${OWNER_CONTACTS.resumeDownloadFilename}) is also in Resume & Achievements.`,
          statusDisclosure: 'Verified external SIH certificates folder — never exaggerated beyond internal selection & nomination.',
          providerMode: 'local_deterministic',
          citations: formatCitations(hits),
          links: [{ label: 'Open Resume & Achievements', actionType: 'open_app', appId: 'resume' }],
          ...(nav !== undefined ? { autoNavigation: nav } : {})
        };
      }
    }
  ],
  [
    'kb-identity-intro',
    {
      docId: 'kb-identity-intro',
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
    }
  ],
  [
    'kb-education',
    {
      docId: 'kb-education',
      matchedTopicId: 'education',
      build: (hits, nav): AssistantReply => ({
        matchedTopicId: 'education',
        heading: `${EDITABLE_OWNER_CONTENT.education.degree} — ${EDITABLE_OWNER_CONTENT.education.institution}`,
        answer: `${OWNER_IDENTITY.name} is pursuing a ${EDITABLE_OWNER_CONTENT.education.degree} at ${EDITABLE_OWNER_CONTENT.education.institution}, with expected graduation in ${EDITABLE_OWNER_CONTENT.education.expectedGraduation}. ${EDITABLE_OWNER_CONTENT.education.courseworkOrCgpaNote}`,
        statusDisclosure: 'Owner-supplied academic profile — CGPA, grades, and transcripts remain unpublished.',
        providerMode: 'local_deterministic',
        citations: formatCitations(hits),
        links: [{ label: 'View About & Education', actionType: 'open_app', appId: 'about' }],
        ...(nav !== undefined ? { autoNavigation: nav } : {})
      })
    }
  ],
  [
    'kb-professional-direction',
    {
      docId: 'kb-professional-direction',
      matchedTopicId: 'direction',
      build: (hits, nav): AssistantReply => ({
        matchedTopicId: 'direction',
        heading: 'Career Direction & Active Engineering Focus',
        answer: `Kundan is focused on becoming an AI Engineer with strong backend and software engineering foundations. Active interests include: ${EDITABLE_OWNER_CONTENT.learningInterests.topics.join('; ')}. ${EDITABLE_OWNER_CONTENT.learningInterests.note}`,
        statusDisclosure: 'Focus areas distinguish active learning from production-verified systems.',
        providerMode: 'local_deterministic',
        citations: formatCitations(hits),
        links: [{ label: 'Open About & Expertise', actionType: 'open_app', appId: 'about' }],
        ...(nav !== undefined ? { autoNavigation: nav } : {})
      })
    }
  ],
  [
    'kb-languages-frameworks',
    {
      docId: 'kb-languages-frameworks',
      matchedTopicId: 'specialization',
      build: (hits, nav): AssistantReply => ({
        matchedTopicId: 'specialization',
        heading: 'Programming Languages, Backend Frameworks & Verification Policy',
        answer: `Domains A, B & I list Python, FastAPI, Flask, RESTful API Architecture, SQLAlchemy, Alembic, Request Validation, Pytest, and API Testing [implemented], with Asynchronous Programming, WebSockets, Server-Sent Events, and Clean Architecture marked [familiar]. ${EDITABLE_OWNER_CONTENT.skills.backendEngineeringSkills.pendingConfirmationNotes} ${EDITABLE_OWNER_CONTENT.skills.frontendTechnologies.pendingConfirmationNotes}`,
        statusDisclosure:
          'Proficiency is NOT inferred from this site’s React/Vite/TypeScript/Tailwind code; domains distinguish implemented, familiar, and exploring tiers.',
        providerMode: 'local_deterministic',
        citations: formatCitations(hits),
        links: [{ label: 'Open Expertise Explorer (A–I)', actionType: 'open_app', appId: 'about' }],
        ...(nav !== undefined ? { autoNavigation: nav } : {})
      })
    }
  ],
  [
    'kb-databases',
    {
      docId: 'kb-databases',
      matchedTopicId: 'databases',
      build: (hits, nav): AssistantReply => ({
        matchedTopicId: 'databases',
        heading: 'Database & Data Engineering Stack (Domain B)',
        answer: `Domain B lists PostgreSQL, SQL, SQLAlchemy, Database Schema Design, Database Migrations, Alembic, and Data Modelling as [implemented]; MySQL, Database Normalization, Query Optimization, Database Indexing, Transactions & ACID Properties, and Connection Pooling as [familiar]; and pgvector as [exploring]. MongoDB is intentionally excluded. ${EDITABLE_OWNER_CONTENT.skills.databases.pendingConfirmationNotes}`,
        statusDisclosure: 'Database optimization & pgvector evidence awaits linked backend repositories.',
        providerMode: 'local_deterministic',
        citations: formatCitations(hits),
        links: [
          { label: 'Open Expertise (Domain B)', actionType: 'open_app', appId: 'about' },
          { label: 'Open Backend Studio', actionType: 'open_app', appId: 'backend-studio' }
        ],
        ...(nav !== undefined ? { autoNavigation: nav } : {})
      })
    }
  ],
  [
    'kb-backend-devops',
    {
      docId: 'kb-backend-devops',
      matchedTopicId: 'backend-studio',
      build: (hits, nav): AssistantReply => ({
        matchedTopicId: 'backend-studio',
        heading: 'Backend System Design, Security & DevOps Studio',
        answer:
          'Domains A & I list Python, FastAPI, Flask, JWT, RBAC, Docker, Git, GitHub, Pytest [implemented] and Linux, Nginx, CI/CD [familiar]. Separately, Backend & System Design Studio has 5 interactive tabs simulating REST API & JWT/RBAC rules, Postgres Indexing & Redis TTL caching, Queues & SSE/WebSockets, Token-Bucket Rate Limiting, and DevOps Basics.',
        statusDisclosure: 'Backend Studio simulations are educational client-side models — no live database or backend server runs in Release 1.',
        providerMode: 'local_deterministic',
        citations: formatCitations(hits),
        links: [{ label: 'Open Backend Studio', actionType: 'open_app', appId: 'backend-studio' }],
        ...(nav !== undefined ? { autoNavigation: nav } : {})
      })
    }
  ],
  [
    'kb-rag-experience',
    {
      docId: 'kb-rag-experience',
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
    }
  ],
  [
    'kb-ai-ml-knowledge',
    {
      docId: 'kb-ai-ml-knowledge',
      matchedTopicId: 'ai-labs',
      build: (hits, nav): AssistantReply => ({
        matchedTopicId: 'ai-labs',
        heading: 'AI Engineering Skills & Interactive Studios (Domains C–H)',
        answer: `Across six AI domains (C–H) in About Me, Kundan lists Supervised/Ensemble ML [implemented/familiar] & Conformal Prediction [exploring]; Deep Learning (ANNs, CNNs/ResNet, LSTMs, Transformers [familiar]; Diffusion & ViT [exploring]); GenAI & LLMs (Tokenization, Context Windows, Prompt/Tool Calling [implemented]; Quantization, KV Cache, Ollama [familiar]; LoRA/QLoRA & vLLM [exploring]); Hybrid RAG; and Bounded Agents, MCP & Prompt-Injection Defence. ${EDITABLE_OWNER_CONTENT.skills.aiMlSkills.pendingConfirmationNotes}`,
        statusDisclosure: 'Deterministic local studio demonstrations (RAG Studio, Agent Lab, LLM & Model Lab) — no external model API calls.',
        providerMode: 'local_deterministic',
        citations: formatCitations(hits),
        links: [
          { label: 'Open RAG Studio', actionType: 'open_app', appId: 'rag-lab' },
          { label: 'Open Agent Lab', actionType: 'open_app', appId: 'agent-mcp-studio' },
          { label: 'Open LLM & Model Lab', actionType: 'open_app', appId: 'llm-studio' }
        ],
        ...(nav !== undefined ? { autoNavigation: nav } : {})
      })
    }
  ],
  [
    'kb-workspace-guide',
    {
      docId: 'kb-workspace-guide',
      matchedTopicId: 'workspace-guide',
      build: (hits, nav): AssistantReply => ({
        matchedTopicId: 'workspace-guide',
        heading: 'Personal Developer OS — Workspace Walkthrough',
        answer:
          'Think of this site like a personal desktop OS with 9 canonical applications: About Me (Finder bio, education, Domains A–I skills & dot-matrix portrait), Projects (AssetFlow AI [In Progress] & NexRoute [Prototype]), Resume (temporary PDF & SIH certificates), Terminal (safe allowlisted portfolio-sh), Backend Studio, RAG Studio, Agent Lab, LLM & Model Lab, and Personal Corner (Snake, Memory Match, 2048 & Spotify). Launch the 9-step Guided Tour or press Ctrl/Cmd+K anytime.',
        statusDisclosure: 'Interactive desktop shell running client-side without backend shell execution.',
        providerMode: 'local_deterministic',
        citations: formatCitations(hits),
        links: [
          { label: 'Start 9-Step Guided Tour', actionType: 'start_tour' },
          { label: 'Open Project Studio', actionType: 'open_app', appId: 'projects' },
          { label: 'Open Terminal', actionType: 'open_app', appId: 'terminal' }
        ],
        ...(nav !== undefined ? { autoNavigation: nav } : {})
      })
    }
  ],
  [
    'kb-recruiter-faq',
    {
      docId: 'kb-recruiter-faq',
      matchedTopicId: 'recruiter-faq',
      build: (hits, nav): AssistantReply => ({
        matchedTopicId: 'recruiter-faq',
        heading: 'Recruiter Transparency & Grounding Policy',
        answer:
          'No corporate employment history is claimed (Kundan is a B.Tech CSE 2027 student). verifiedProjects stays at 0 until full repositories and measured benchmarks are verified; AssetFlow AI (In Progress) and NexRoute (Prototype) stay clearly labeled, and Backend Studio, RAG Studio, Agent Lab, LLM & Model Lab, plus this assistant run deterministically client-side without external paid LLM APIs.',
        statusDisclosure: 'Missing details are never fabricated — verified links and status boundaries are preserved.',
        providerMode: 'local_deterministic',
        citations: formatCitations(hits),
        links: [
          { label: 'Open Project Studio', actionType: 'open_app', appId: 'projects' },
          { label: 'Open Finder — About Me', actionType: 'open_app', appId: 'about' }
        ],
        ...(nav !== undefined ? { autoNavigation: nav } : {})
      })
    }
  ],
  [
    'kb-contact-resume',
    {
      docId: 'kb-contact-resume',
      matchedTopicId: 'resume',
      build: (hits, nav): AssistantReply => ({
        matchedTopicId: 'resume',
        heading: 'Resume PDF & Verified Contact Channels',
        answer: `A temporary downloadable resume (${OWNER_CONTACTS.resumeDownloadFilename} served at ${OWNER_CONTACTS.resumePdfUrl}) and verified Smart India Hackathon Participation & Nomination certificates (Team NEXROUTE) live inside the Resume & Achievements window. Verified contacts: Email (${OWNER_CONTACTS.email}), GitHub (${OWNER_CONTACTS.githubUrl}), and LinkedIn (${OWNER_CONTACTS.linkedinUrl}).`,
        statusDisclosure: 'Temporary earlier PDF snapshot preserved unmodified — replaceable cleanly at /resume.pdf.',
        providerMode: 'local_deterministic',
        citations: formatCitations(hits),
        links: [
          { label: 'Open Resume & Achievements', actionType: 'open_app', appId: 'resume' },
          { label: 'Open Quick Contact Channels', actionType: 'open_contact' }
        ],
        ...(nav !== undefined ? { autoNavigation: nav } : {})
      })
    }
  ]
]);

const SECRET_LEAK_RE =
  /(?:sk-[A-Za-z0-9_-]{8,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{20,}|gh[pou]_[A-Za-z0-9]{16,}|xox[baprs]-[A-Za-z0-9-]{10,}|Bearer\s+[A-Za-z0-9._-]{16,}|BEGIN\s+[A-Z ]*PRIVATE KEY)/i;

function verifyHostedCitations(citations: readonly AssistantCitation[]): readonly AssistantCitation[] {
  const byId = new Map(PORTFOLIO_KNOWLEDGE_BASE.map((d) => [d.id, d]));
  const verified: AssistantCitation[] = [];
  for (const cite of citations) {
    const canonical = byId.get(cite.docId);
    if (canonical === undefined) {
      continue;
    }
    verified.push({
      docId: canonical.id,
      title: canonical.title,
      sourceRef: canonical.sourceRef,
      verifiedStatus: canonical.verifiedStatus
    });
  }
  return verified;
}

export function validateAndSanitizeAssistantReply(reply: AssistantReply): AssistantReply {
  const safeLinks = reply.links
    .filter((link) => {
      if (link.actionType === 'open_app') {
        return link.appId !== undefined && CANONICAL_APP_ID_SET.has(link.appId);
      }
      return link.actionType === 'open_contact' || link.actionType === 'start_tour';
    })
    .filter((link) => !SECRET_LEAK_RE.test(link.label));

  const safeNav =
    reply.autoNavigation !== undefined &&
    (reply.autoNavigation.actionType !== 'open_app' ||
      (reply.autoNavigation.appId !== undefined && CANONICAL_APP_ID_SET.has(reply.autoNavigation.appId)))
      ? reply.autoNavigation
      : undefined;

  let safeHeading = stripAssistantControlChars(reply.heading);
  let safeAnswer = stripAssistantControlChars(reply.answer);
  let safeDisclosure = stripAssistantControlChars(reply.statusDisclosure);
  const safeModelLabel =
    reply.modelLabel !== undefined ? stripAssistantControlChars(reply.modelLabel).slice(0, 80) : undefined;

  const hasSecretLeak =
    SECRET_LEAK_RE.test(safeAnswer) ||
    SECRET_LEAK_RE.test(safeHeading) ||
    SECRET_LEAK_RE.test(safeDisclosure) ||
    (safeModelLabel !== undefined && SECRET_LEAK_RE.test(safeModelLabel)) ||
    reply.citations.some(
      (c) =>
        SECRET_LEAK_RE.test(c.docId) ||
        SECRET_LEAK_RE.test(c.title) ||
        SECRET_LEAK_RE.test(c.sourceRef) ||
        SECRET_LEAK_RE.test(c.verifiedStatus)
    );

  if (safeAnswer.length === 0 || hasSecretLeak) {
    safeHeading = 'Response Blocked by Output Validation';
    safeAnswer =
      'Response blocked by output safety validation. Only approved public portfolio knowledge may be displayed.';
    safeDisclosure = 'Output Validation Guardrail Triggered.';
  }

  const combinedText = `${safeHeading}\n${safeAnswer}\n${safeDisclosure}`;

  const headingAndAnswer = `${safeHeading}\n${safeAnswer}`;

  // Grounding invariant guards across heading & answer using exact word boundaries
  if (
    /\bassetflow\b/i.test(combinedText) &&
    /\b(?:completed|finished|verified\s+project|production-ready|live\s+in\s+production|promoted\s+to\s+verified)\b/i.test(
      headingAndAnswer
    ) &&
    !/not promoted to verifiedprojects|\b(?:not|never|none)\b[^.]{0,40}\b(?:finished|completed|verified)\b/i.test(
      headingAndAnswer
    )
  ) {
    safeDisclosure = `Corrected Status Guard: AssetFlow AI is IN PROGRESS (verifiedProjects remains ${PORTFOLIO_FOUNDATION.verifiedProjects.length}).`;
    safeAnswer = `[Status Correction: AssetFlow AI is IN PROGRESS and verifiedProjects remains ${PORTFOLIO_FOUNDATION.verifiedProjects.length}.] ${safeAnswer}`;
  }

  if (
    /\b(?:nexroute|next\s*route|sih)\b/i.test(combinedText) &&
    /\b(?:national(?:-level)?\s+(?:final(?:ist|s)?|winner)|won\s+sih(?:\s+national)?|deployed\s+(?:in\s+production|live\s+as\s+a\s+service)|verified\s+project)\b/i.test(
      headingAndAnswer
    ) &&
    !/\bnot\b[^.]{0,40}\b(?:national|finalist|winner|deployed|verified)|never\s+claimed/i.test(headingAndAnswer)
  ) {
    safeDisclosure =
      'Corrected Status Guard: SIH Next Route (NexRoute) is an internal round selection/nomination & Colab PROTOTYPE only.';
    safeAnswer = `[Status Correction: SIH Next Route (NexRoute) is a Colab PROTOTYPE & internal round selection/nomination — MUST NOT be represented as a national finalist or winner.] ${safeAnswer}`;
  }

  return {
    ...reply,
    heading: safeHeading.slice(0, 160),
    answer: safeAnswer.slice(0, 2000),
    statusDisclosure: safeDisclosure.slice(0, 320),
    ...(safeModelLabel !== undefined && safeModelLabel.length > 0 ? { modelLabel: safeModelLabel } : {}),
    citations:
      reply.providerMode === 'hosted_llm' ? verifyHostedCitations(reply.citations) : reply.citations,
    links: safeLinks,
    ...(safeNav !== undefined ? { autoNavigation: safeNav } : {})
  };
}

function selectSynthesisRuleForHits(
  hits: readonly RetrievedKnowledgeHit[],
  navCommand?: AssistantNavigationCommand
): DocSynthesisRule | undefined {
  if (hits.length === 0) {
    return undefined;
  }
  if (navCommand?.actionType === 'open_app' && navCommand.appId !== undefined) {
    const matchingNavHit = hits.find((hit) =>
      hit.doc.actions.some((a) => a.actionType === 'open_app' && a.appId === navCommand.appId)
    );
    if (matchingNavHit !== undefined) {
      const matchedRule = SYNTHESIS_BY_DOC_ID.get(matchingNavHit.doc.id);
      if (matchedRule !== undefined) {
        return matchedRule;
      }
    }
  }
  return SYNTHESIS_BY_DOC_ID.get(hits[0]!.doc.id);
}

const CONVERSATIONAL_GREETING_RE = /^(?:hi|hello|hey|greetings|good\s+(?:morning|afternoon|evening))[\s!.,?]*$/i;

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

  if (CONVERSATIONAL_GREETING_RE.test(cleanQuestion)) {
    return validateAndSanitizeAssistantReply({
      matchedTopicId: 'greeting',
      heading: 'Welcome to Kundan’s Portfolio Assistant',
      answer:
        'Hello! You can ask me who Kundan Kumar is, inspect AssetFlow AI (In Progress) or SIH Next Route (Prototype), explore his AI/RAG/Backend skills, open any studio window, or locate his temporary resume PDF and SIH certificates.',
      statusDisclosure: 'Local Grounded Portfolio Knowledge Assistant — zero external API calls.',
      providerMode: 'local_deterministic',
      citations: [],
      links: [
        { label: 'Start 9-Step Guided Tour', actionType: 'start_tour' },
        { label: 'Open Project Studio', actionType: 'open_app', appId: 'projects' }
      ]
    });
  }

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
        'Only the nine approved Personal Developer OS applications (About Me, Projects, Resume, Terminal, Backend Studio, RAG Studio, Agent Lab, LLM & Model Lab, Personal Corner), Quick Contact, and the 9-step Guided Tour can be opened. Arbitrary URLs or shell commands are blocked.',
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

  // Unsupported employment / metric queries (preserving "worked with Python/Colab" & "Google Colab/Drive")
  if (
    /(?:\b(?:worked|work(?:ing)?)\s+at\b|\b(?:intern(?:ed|ship)?|employed|employee|job)\s+(?:at|with|for)\b|\b(?:employment|work)\s+history\b|\bgithub\s+star(?:s|\s+count)?\b|\bstar\s+count\b|\bgoogle(?!\s*(?:colab|drive)\b)\b|\b(?:microsoft|amazon|meta|tcs|infosys|wipro|accenture)\b)/i.test(
      lowerQuery
    )
  ) {
    const isGithubStars = /\bgithub\s+star|\bstar\s+count\b/i.test(lowerQuery);
    const supportHits = retrievePortfolioKnowledge('education nims university employment', 2);
    return validateAndSanitizeAssistantReply({
      matchedTopicId: 'unsupported_claim',
      heading: 'Not Currently Documented in Public Portfolio',
      answer: isGithubStars
        ? 'Repository analytics such as GitHub star counts or production telemetry metrics are not published or verified in this portfolio knowledge base. Confirmed GitHub links are available in Contact Channels and Case Studies.'
        : 'No corporate employment history or external company internships are currently documented in Kundan Kumar’s public portfolio. He is a B.Tech Computer Science Engineering student at NIMS University, Jaipur (expected graduation 2027) presenting academic, SIH prototype, and minor-project architecture work.',
      statusDisclosure: 'No Fabrication Policy — undocumented metrics and employment are explicitly stated as missing.',
      providerMode: 'local_deterministic',
      citations: formatCitations(supportHits),
      links: [{ label: 'Open About Me', actionType: 'open_app', appId: 'about' }]
    });
  }

  const navCommand = resolveAllowlistedNavigation(cleanQuestion);
  const hits = retrievePortfolioKnowledge(cleanQuestion, 3);

  if (navCommand !== undefined && hits.length > 0 && navCommand.actionType === 'open_app' && navCommand.appId !== undefined) {
    const targetApp = APP_DESCRIPTORS.find((item) => item.id === navCommand.appId);
    const matchingSynth = selectSynthesisRuleForHits(hits, navCommand);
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
        'That question is not currently documented in the approved public portfolio knowledge base. Ask about Kundan Kumar’s education (NIMS University 2027), AI & Backend engineering focus, AssetFlow AI (In Progress), SIH Next Route (Prototype), interactive studios, temporary resume PDF, SIH certificates, or verified contact channels.',
      statusDisclosure: 'Out-of-Scope Refusal — unverified facts or external trivia are never fabricated.',
      providerMode: 'local_deterministic',
      citations: [],
      links: [
        { label: 'Explore About Me', actionType: 'open_app', appId: 'about' },
        { label: 'Open Project Studio', actionType: 'open_app', appId: 'projects' }
      ]
    });
  }

  const synthesis = selectSynthesisRuleForHits(hits, navCommand);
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

function sanitizeSessionHistoryForRequest(
  rawHistory: readonly { readonly role: 'user' | 'assistant'; readonly text: string }[] | undefined
): readonly { readonly role: 'user' | 'assistant'; readonly text: string }[] {
  if (rawHistory === undefined || rawHistory.length === 0) {
    return [];
  }
  return rawHistory
    .slice(-MAX_SESSION_HISTORY_MESSAGES)
    .filter((entry) => entry.role === 'user' || entry.role === 'assistant')
    .map((entry) => ({
      role: entry.role,
      text: stripAssistantControlChars(entry.text).slice(0, MAX_SESSION_HISTORY_ITEM_CHARS)
    }))
    .filter((entry) => entry.text.length > 0);
}

export async function askPortfolioAssistant(
  rawQuestion: string,
  options: AskAssistantOptions = {}
): Promise<AssistantReply> {
  const localBaseline = answerPortfolioQuestion(rawQuestion);
  const terminalLocalTopicIds = new Set([
    'empty',
    'input_too_long',
    'greeting',
    'injection_blocked',
    'unavailable',
    'invalid_navigation',
    'unsupported_claim',
    'fallback'
  ]);
  if (terminalLocalTopicIds.has(localBaseline.matchedTopicId)) {
    return localBaseline;
  }

  const client = options.apiClient ?? resolveActivePortfolioApiClient();
  if (!client.enabled || client.requestAssistant === undefined) {
    return localBaseline;
  }

  const clean = sanitizeAndValidateAssistantQuery(rawQuestion).cleanQuery;
  const boundedHistory = sanitizeSessionHistoryForRequest(options.sessionHistory);

  try {
    // Send ONLY query + bounded sanitized history; never supply retrievedDocIds or delimitedContext from browser.
    const remote = await client.requestAssistant(
      {
        query: clean,
        sessionHistory: boundedHistory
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
