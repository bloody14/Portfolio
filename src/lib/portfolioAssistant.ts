import type { AppId } from '../data/verified/types.ts';
import { EDITABLE_OWNER_CONTENT } from '../data/verified/ownerContent.ts';
import { DRAFT_PROJECT_CASE_STUDIES } from '../data/verified/candidateCaseStudies.ts';
import {
  OWNER_ACHIEVEMENTS,
  OWNER_CONTACTS,
  OWNER_IDENTITY,
  PORTFOLIO_FOUNDATION
} from '../data/verified/shell.ts';

export const MAX_ASSISTANT_QUERY_CHARS = 240;

export interface AssistantActionLink {
  readonly label: string;
  readonly actionType: 'open_app' | 'open_contact';
  readonly appId?: AppId;
}

export interface AssistantReply {
  readonly matchedTopicId: string;
  readonly heading: string;
  readonly answer: string;
  readonly statusDisclosure: string;
  readonly links: readonly AssistantActionLink[];
}

export const ASSISTANT_SUGGESTED_QUESTIONS: readonly string[] = [
  'Who is Kundan Kumar?',
  'What does he specialize in?',
  'What projects has he worked on?',
  'What is AssetFlow AI?',
  'What is SIH Next Route?',
  'Which backend technologies are demonstrated?',
  'What AI/ML concepts are explored?',
  'Where can I find the resume & SIH certificates?',
  'How can I contact Kundan Kumar?'
];

const ESC_CHAR = String.fromCodePoint(0x1b);
const ANSI_ESCAPE_RE = new RegExp(`${ESC_CHAR}\\[[0-9;]*[A-Za-z]`, 'g');

function stripUnsafeQueryChars(raw: string): string {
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
  return out.trim().slice(0, MAX_ASSISTANT_QUERY_CHARS);
}

function tokenizeQuery(cleanQuery: string): readonly string[] {
  return cleanQuery
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((tok) => tok.length >= 2);
}

interface KnowledgeTopicEntry {
  readonly id: string;
  readonly keywords: readonly string[];
  readonly phraseBoosts: readonly string[];
  readonly buildReply: () => AssistantReply;
}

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
  'home address'
];

const TOPICS: readonly KnowledgeTopicEntry[] = [
  {
    id: 'assetflow',
    keywords: ['assetflow', 'asset', 'flow', 'render', 'barcode', 'allocation', 'inventory', 'group', 'minor'],
    phraseBoosts: ['assetflow ai', 'asset management'],
    buildReply: (): AssistantReply => {
      const study = DRAFT_PROJECT_CASE_STUDIES.find((s) => s.slug === 'assetflow-ai');
      return {
        matchedTopicId: 'assetflow',
        heading: 'AssetFlow AI (Status: In Progress — Group Minor Project)',
        answer:
          study !== undefined
            ? `${study.problemStatement} Current status: ${study.statusSummaryBadge}. A web prototype UI is deployed on Render with 5 owner-supplied staging UI screenshots (Organization Sign-In, Executive Overview Dashboard, 3D Hardware Lab, Requests + AI Copilot, and AI & Predictive Intelligence Local DB/RAG Fallback view), while backend APIs, database persistence, RBAC enforcement, barcode scanning, and ML/RAG modules remain explicitly pending source repository inspection.`
            : 'AssetFlow AI is an in-progress group minor project with 5 staging preview screens and planned backend/AI capabilities.',
        statusDisclosure:
          'Draft / In Progress Candidate — NOT promoted to verifiedProjects until source repository and full module parity are verified.',
        links: [{ label: 'Open AssetFlow Case Study', actionType: 'open_app', appId: 'projects' }]
      };
    }
  },
  {
    id: 'nexroute',
    keywords: ['sih', 'nexroute', 'next', 'route', 'qpso', 'swarm', 'quantum', 'colab', 'vrp', 'traffic', 'optimization'],
    phraseBoosts: ['next route', 'sih next route', 'particle swarm', 'smart india hackathon'],
    buildReply: (): AssistantReply => {
      const study = DRAFT_PROJECT_CASE_STUDIES.find((s) => s.slug === 'sih-next-route');
      const sih = OWNER_ACHIEVEMENTS[0];
      return {
        matchedTopicId: 'nexroute',
        heading: 'SIH Next Route / NexRoute (Status: Prototype — Google Colab & QPSO)',
        answer:
          study !== undefined
            ? `${study.objective} Optimization work runs in Google Colab using Quantum Particle Swarm Optimization (QPSO) over weighted traffic graphs. Further development and verified quantitative benchmarks are planned. Recognition note: ${sih?.distinction ?? 'Internal round selection'} — never claimed as a national final winner.`
            : 'SIH Next Route (NexRoute) is an early-stage Colab optimization prototype exploring QPSO routing.',
        statusDisclosure:
          'Prototype Only (Not Deployed) — Participation & Nomination certificates linked in Resume; quantitative benchmark logs remain pending.',
        links: [
          { label: 'Inspect Case Study', actionType: 'open_app', appId: 'projects' },
          { label: 'View SIH Recognition & Certificates', actionType: 'open_app', appId: 'resume' }
        ]
      };
    }
  },
  {
    id: 'projects',
    keywords: ['project', 'projects', 'work', 'built', 'portfolio', 'case', 'study', 'studies', 'verified'],
    phraseBoosts: ['what projects', 'worked on', 'projects', 'project'],
    buildReply: (): AssistantReply => ({
      matchedTopicId: 'projects',
      heading: `Projects Overview (${PORTFOLIO_FOUNDATION.verifiedProjects.length} Verified · ${DRAFT_PROJECT_CASE_STUDIES.length} Candidate Case Studies)`,
      answer:
        'Following strict evidence governance, published verifiedProjects is currently 0 while two candidate case studies are documented honestly inside Projects Studio: (1) AssetFlow AI [In Progress] — group minor project with a live Render frontend prototype; and (2) SIH Next Route (NexRoute) [Prototype] — Colab QPSO traffic optimization research prototype.',
      statusDisclosure: 'Verified-Project Gate Active — unfinished or unverified features are explicitly separated.',
      links: [{ label: 'Open Projects Studio', actionType: 'open_app', appId: 'projects' }]
    })
  },
  {
    id: 'owner-identity',
    keywords: ['who', 'kundan', 'kumar', 'owner', 'student', 'college', 'university', 'nims', 'education', 'btech', 'degree', '2027'],
    phraseBoosts: ['who is', 'about kundan', 'education'],
    buildReply: (): AssistantReply => ({
      matchedTopicId: 'owner-identity',
      heading: `${OWNER_IDENTITY.name} — ${OWNER_IDENTITY.roleHeadline}`,
      answer: `${OWNER_IDENTITY.name} is a ${OWNER_IDENTITY.educationDegree} student at ${OWNER_IDENTITY.university} (expected graduation ${OWNER_IDENTITY.graduationYear}). ${OWNER_IDENTITY.heroTagline}`,
      statusDisclosure:
        'Owner-supplied academic & identity facts. Coursework grades/CGPA remain explicitly withheld as pending.',
      links: [{ label: 'Open Finder — About Me', actionType: 'open_app', appId: 'about' }]
    })
  },
  {
    id: 'specialization',
    keywords: ['specialize', 'specialization', 'skills', 'stack', 'expertise', 'focus', 'interests', 'learning'],
    phraseBoosts: ['specialize in', 'technical skills'],
    buildReply: (): AssistantReply => ({
      matchedTopicId: 'specialization',
      heading: 'Specialization & Technical Focus',
      answer: `Kundan focuses on AI Engineering and Backend Engineering — combining Python, FastAPI/Flask, PostgreSQL/SQL, Docker/Linux/Nginx DevOps basics with ML, Deep Learning, Transformers, Hybrid RAG, Bounded Agents & MCP. ${EDITABLE_OWNER_CONTENT.learningInterests.note}`,
      statusDisclosure:
        'Proficiency is NOT automatically claimed from this site’s own React/Tailwind code; domains distinguish implemented, familiar concepts, and learning areas.',
      links: [{ label: 'Open Expertise Explorer (A–I)', actionType: 'open_app', appId: 'about' }]
    })
  },
  {
    id: 'backend-studio',
    keywords: ['backend', 'api', 'rest', 'jwt', 'rbac', 'postgres', 'postgresql', 'redis', 'queue', 'dlq', 'rate', 'devops', 'docker', 'nginx', 'cicd'],
    phraseBoosts: ['backend technologies', 'system design', 'devops basics'],
    buildReply: (): AssistantReply => ({
      matchedTopicId: 'backend-studio',
      heading: 'Demonstrated Backend & DevOps Architecture Studio',
      answer:
        'Backend & System Design Studio interactively demonstrates HTTP 401 vs 403 JWT/RBAC enforcement, RFC 7807 Problem Details errors, PostgreSQL B-tree indexing + Redis cache-aside TTL flows, async retry + Dead-Letter Queues, token-bucket rate limiting, and DevOps basics (Docker multi-stage builds, Linux/Nginx proxy, CI/CD + Pytest).',
      statusDisclosure: 'Educational Visualization & Local State Simulators — runs entirely client-side with zero live backend server.',
      links: [{ label: 'Open Backend & DevOps Studio', actionType: 'open_app', appId: 'backend-studio' }]
    })
  },
  {
    id: 'ai-labs',
    keywords: ['ai', 'ml', 'llm', 'rag', 'agent', 'agents', 'mcp', 'vram', 'quantization', 'attention', 'rerank', 'bm25', 'deep', 'neural', 'transformer'],
    phraseBoosts: ['ai/ml concepts', 'ai labs', 'rag studio'],
    buildReply: (): AssistantReply => ({
      matchedTopicId: 'ai-labs',
      heading: 'AI, RAG, Agent & LLM Interactive Labs',
      answer:
        'Three interactive workspaces explore AI engineering concepts locally: (1) RAG Studio — word-window chunking, BM25 + concept-vector RRF retrieval & XML-escaped grounding; (2) Agent Lab — 7-stage ReAct/MCP execution & strict Zod schema blocking; and (3) LLM & Model Lab — causal self-attention & GQA/quantization VRAM estimation.',
      statusDisclosure: 'Deterministic local demonstrations — no external LLM API calls or model training claims.',
      links: [
        { label: 'Open RAG Studio', actionType: 'open_app', appId: 'rag-lab' },
        { label: 'Open Agent Lab', actionType: 'open_app', appId: 'agent-mcp-studio' },
        { label: 'Open LLM Lab', actionType: 'open_app', appId: 'llm-studio' }
      ]
    })
  },
  {
    id: 'resume',
    keywords: ['resume', 'cv', 'pdf', 'download', 'certificate', 'certificates', 'nomination', 'participation', 'credentials'],
    phraseBoosts: ['find the resume', 'resume pdf', 'sih certificate'],
    buildReply: (): AssistantReply => ({
      matchedTopicId: 'resume',
      heading: 'Resume PDF & SIH Credentials',
      answer: `A temporary downloadable resume (${OWNER_CONTACTS.resumeDownloadFilename}) is available inside the Resume & Achievements window while a revised AI/ML & Backend resume is being prepared. The same window provides verified external links for Smart India Hackathon Participation & Nomination certificates (Team NEXROUTE).`,
      statusDisclosure: 'Temporary earlier PDF snapshot preserved unmodified — replaceable seamlessly at the same asset path.',
      links: [{ label: 'Open Resume & Achievements', actionType: 'open_app', appId: 'resume' }]
    })
  },
  {
    id: 'contact',
    keywords: ['contact', 'email', 'mail', 'linkedin', 'github', 'reach', 'hire', 'social', 'connect'],
    phraseBoosts: ['contact kundan', 'linkedin', 'github'],
    buildReply: (): AssistantReply => ({
      matchedTopicId: 'contact',
      heading: 'Verified Contact Channels',
      answer: `You can reach ${OWNER_CONTACTS.name} via verified channels: Email (${OWNER_CONTACTS.email}), GitHub (${OWNER_CONTACTS.githubUrl}), and LinkedIn (${OWNER_CONTACTS.linkedinUrl}). Only confirmed links are published.`,
      statusDisclosure: 'Verified owner channels — third-party contact forms and trackers are intentionally omitted.',
      links: [{ label: 'Open Quick Contact Channels', actionType: 'open_contact' }]
    })
  }
];

export function answerPortfolioQuestion(rawQuestion: string): AssistantReply {
  const cleanQuestion = stripUnsafeQueryChars(rawQuestion);
  if (cleanQuestion.length === 0) {
    return {
      matchedTopicId: 'empty',
      heading: 'Ask About Kundan Kumar’s Portfolio',
      answer:
        'Select a suggested question or type a topic such as projects (AssetFlow AI / SIH Next Route), AI/backend labs, education, resume, or verified contact channels.',
      statusDisclosure: 'Local Deterministic Portfolio Knowledge Assistant — zero external API calls.',
      links: [{ label: 'Open Finder Overview', actionType: 'open_app', appId: 'about' }]
    };
  }

  const tokens = tokenizeQuery(cleanQuestion);
  const lowerQuery = cleanQuestion.toLowerCase();

  if (
    tokens.some((tok) => PRIVATE_OR_PROBE_PATTERNS.has(tok)) ||
    PRIVATE_PROBE_PHRASES.some((phrase) => lowerQuery.includes(phrase))
  ) {
    return {
      matchedTopicId: 'unavailable',
      heading: 'Information Unavailable or Private',
      answer:
        'This portfolio assistant only answers from approved public portfolio data (education at NIMS University, candidate case studies, interactive studio demos, temporary resume, SIH certificates, and public contact links). Private details, credentials, unpublished documents, and system internals are unavailable.',
      statusDisclosure: 'Strict Read-Only Public Corpus Boundary Enforced.',
      links: [{ label: 'Open Contact Channels', actionType: 'open_contact' }]
    };
  }

  let bestTopic: KnowledgeTopicEntry | null = null;
  let bestScore = 0;

  for (const topic of TOPICS) {
    let score = 0;
    const kwSet = new Set(topic.keywords);
    for (const tok of tokens) {
      if (kwSet.has(tok)) {
        score += 2;
      }
    }
    for (const phrase of topic.phraseBoosts) {
      if (lowerQuery.includes(phrase)) {
        score += 4;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }

  if (bestTopic === null || bestScore < 2) {
    return {
      matchedTopicId: 'fallback',
      heading: 'Topic Outside Public Portfolio Knowledge',
      answer:
        'I can only answer verified public questions about Kundan Kumar’s education (NIMS University 2027), engineering focus, AssetFlow AI, SIH Next Route (NexRoute), Backend/RAG/Agent/LLM interactive studios, temporary resume PDF, SIH certificates, and verified GitHub/LinkedIn/email links.',
      statusDisclosure: 'No fabrication or unverified external model guessing permitted.',
      links: [
        { label: 'Explore About Me', actionType: 'open_app', appId: 'about' },
        { label: 'Open Projects', actionType: 'open_app', appId: 'projects' }
      ]
    };
  }

  return bestTopic.buildReply();
}
