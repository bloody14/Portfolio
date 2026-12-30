import { DRAFT_PROJECT_CASE_STUDIES } from '../verified/candidateCaseStudies.ts';
import { TECHNICAL_EXPERTISE_GROUPS } from '../verified/expertise.ts';
import { EDITABLE_OWNER_CONTENT } from '../verified/ownerContent.ts';
import { OWNER_PROFILE_CONFIG, SPOTIFY_PLAYLIST_CONFIG } from '../verified/profile.ts';
import {
  OWNER_ACHIEVEMENTS,
  OWNER_CONTACTS,
  OWNER_IDENTITY,
  PORTFOLIO_FOUNDATION
} from '../verified/shell.ts';
import { PORTFOLIO_TOUR_STEPS } from '../verified/tourSteps.ts';
import type { AppId } from '../verified/types.ts';

export type KnowledgeCategory =
  | 'identity'
  | 'education'
  | 'skills'
  | 'ai_ml'
  | 'backend'
  | 'project'
  | 'achievement'
  | 'workspace'
  | 'faq'
  | 'contact_resume';

export type KnowledgeVerifiedStatus =
  | 'owner_supplied'
  | 'verified_link'
  | 'in_progress'
  | 'prototype'
  | 'local_demo'
  | 'pending_owner_input';

export interface KnowledgeActionSpec {
  readonly label: string;
  readonly actionType: 'open_app' | 'open_contact' | 'start_tour';
  readonly appId?: AppId;
}

export interface PortfolioKnowledgeDocument {
  readonly id: string;
  readonly title: string;
  readonly category: KnowledgeCategory;
  readonly publicScope: 'public';
  readonly sourceRef: string;
  readonly verifiedStatus: KnowledgeVerifiedStatus;
  readonly lastVerifiedDate: string;
  readonly keywords: readonly string[];
  readonly phraseBoosts: readonly string[];
  readonly summary: string;
  readonly content: string;
  readonly statusDisclosure: string;
  readonly actions: readonly KnowledgeActionSpec[];
}

function summarizeGroupItems(groupId: string): string {
  const group = TECHNICAL_EXPERTISE_GROUPS.find((item) => item.id === groupId);
  if (group === undefined) {
    return '';
  }
  const allLabels = group.subgroups.flatMap((sub) => sub.items.map((entry) => entry.label));
  return allLabels.join(', ');
}

const assetFlowStudy = DRAFT_PROJECT_CASE_STUDIES.find((study) => study.slug === 'assetflow-ai');
const nexRouteStudy = DRAFT_PROJECT_CASE_STUDIES.find((study) => study.slug === 'sih-next-route');
const sihAchievement = OWNER_ACHIEVEMENTS[0];

export const PORTFOLIO_KNOWLEDGE_BASE: readonly PortfolioKnowledgeDocument[] = [
  {
    id: 'kb-identity-intro',
    title: 'Kundan Kumar — Personal Introduction & Role Positioning',
    category: 'identity',
    publicScope: 'public',
    sourceRef: 'src/data/verified/shell.ts#OWNER_IDENTITY',
    verifiedStatus: 'owner_supplied',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'intro',
      'introduction',
      'bio',
      'biography',
      'profile',
      'role',
      'headline',
      'engineer',
      'philosophy'
    ],
    phraseBoosts: ['who is kundan', 'who is', 'about me', 'introduce kundan', 'personal introduction'],
    summary: `${OWNER_IDENTITY.name} — ${OWNER_IDENTITY.roleHeadline}. ${OWNER_IDENTITY.heroTagline}`,
    content: `${OWNER_IDENTITY.name} is an undergraduate Computer Science Engineering student (${OWNER_IDENTITY.educationDegree}, ${OWNER_IDENTITY.university}, expected ${OWNER_IDENTITY.graduationYear}) positioning as an ${OWNER_IDENTITY.roleHeadline}. ${OWNER_IDENTITY.aboutParagraphs[1]} ${OWNER_IDENTITY.aboutParagraphs[4]}`,
    statusDisclosure: 'Owner-supplied identity & positioning — private personal contact/academic details withheld.',
    actions: [{ label: 'Open Finder — About Me', actionType: 'open_app', appId: 'about' }]
  },
  {
    id: 'kb-education',
    title: 'Academic Background & Graduation Timeline',
    category: 'education',
    publicScope: 'public',
    sourceRef: 'src/data/verified/ownerContent.ts#education',
    verifiedStatus: 'owner_supplied',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'education',
      'degree',
      'btech',
      'computer',
      'science',
      'engineering',
      'university',
      'nims',
      'jaipur',
      'college',
      'graduation',
      '2027',
      'student',
      'cse'
    ],
    phraseBoosts: ['nims university', 'graduation year', 'btech cse', 'academic background'],
    summary: `${EDITABLE_OWNER_CONTENT.education.degree} at ${EDITABLE_OWNER_CONTENT.education.institution} (Expected ${EDITABLE_OWNER_CONTENT.education.expectedGraduation}).`,
    content: `Kundan Kumar is pursuing a ${EDITABLE_OWNER_CONTENT.education.degree} at ${EDITABLE_OWNER_CONTENT.education.institution}, expected to graduate in ${EDITABLE_OWNER_CONTENT.education.expectedGraduation}. ${EDITABLE_OWNER_CONTENT.education.courseworkOrCgpaNote}`,
    statusDisclosure: 'Coursework grades, CGPA, and official transcripts are not published in this public corpus.',
    actions: [{ label: 'View About & Education', actionType: 'open_app', appId: 'about' }]
  },
  {
    id: 'kb-professional-direction',
    title: 'Professional Direction & Active Learning Focus',
    category: 'identity',
    publicScope: 'public',
    sourceRef: 'src/data/verified/ownerContent.ts#learningInterests',
    verifiedStatus: 'owner_supplied',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'direction',
      'career',
      'focus',
      'goal',
      'interests',
      'specialize',
      'specialization',
      'learning',
      'philosophy'
    ],
    phraseBoosts: ['career direction', 'specialize in', 'engineering philosophy', 'learning journey'],
    summary: OWNER_IDENTITY.aboutParagraphs[5] ?? OWNER_IDENTITY.heroTagline,
    content: `Kundan is focused on becoming an AI Engineer with strong backend and software engineering foundations. Active engineering interests include: ${EDITABLE_OWNER_CONTENT.learningInterests.topics.join('; ')}. Note: ${EDITABLE_OWNER_CONTENT.learningInterests.note}`,
    statusDisclosure: 'Focus areas distinguish active learning from production-verified systems.',
    actions: [
      { label: 'Open About & Expertise', actionType: 'open_app', appId: 'about' },
      { label: 'Open RAG Studio', actionType: 'open_app', appId: 'rag-lab' }
    ]
  },
  {
    id: 'kb-languages-frameworks',
    title: 'Programming Languages, API Frameworks & Testing Stack',
    category: 'skills',
    publicScope: 'public',
    sourceRef: 'src/data/verified/expertise.ts#backend',
    verifiedStatus: 'owner_supplied',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'languages',
      'language',
      'python',
      'fastapi',
      'flask',
      'framework',
      'frameworks',
      'sqlalchemy',
      'alembic',
      'pytest',
      'postman',
      'frontend',
      'react',
      'typescript',
      'skills',
      'stack'
    ],
    phraseBoosts: ['programming languages', 'frameworks and technologies', 'tech stack'],
    summary: 'Primary backend language/frameworks listed: Python, FastAPI, Flask, SQLAlchemy, Alembic, and Pytest.',
    content: `Backend & data frameworks catalogued in Domains A–I include Python, FastAPI, Flask, RESTful API Architecture, SQLAlchemy, Alembic, Middleware Architecture, Request Validation, Pytest, and API Testing. Frontend integrity disclosure: ${EDITABLE_OWNER_CONTENT.skills.frontendTechnologies.pendingConfirmationNotes}`,
    statusDisclosure:
      'Skill entries distinguish implemented, familiar, and exploring levels; proficiency is never inferred from this portfolio site’s React/Vite shell.',
    actions: [{ label: 'Explore Skills (Domains A–I)', actionType: 'open_app', appId: 'about' }]
  },
  {
    id: 'kb-databases',
    title: 'Databases & Data Engineering Skills',
    category: 'skills',
    publicScope: 'public',
    sourceRef: 'src/data/verified/expertise.ts#databases',
    verifiedStatus: 'owner_supplied',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'database',
      'databases',
      'postgresql',
      'postgres',
      'mysql',
      'sql',
      'sqlalchemy',
      'alembic',
      'indexing',
      'acid',
      'migrations',
      'pgvector',
      'normalization',
      'pooling',
      'data'
    ],
    phraseBoosts: ['database design', 'vector database', 'query optimization'],
    summary: `Database domains cover PostgreSQL, MySQL, SQL, schema design, indexing, ACID guarantees, migrations, and exploring pgvector.`,
    content: `Domain B (Database & Data Engineering) covers: ${summarizeGroupItems('databases')}. ${EDITABLE_OWNER_CONTENT.skills.databases.pendingConfirmationNotes}`,
    statusDisclosure: 'MongoDB is intentionally not part of Kundan’s database stack; query benchmarks await linked repo inspection.',
    actions: [{ label: 'Open Backend & DB Studio', actionType: 'open_app', appId: 'backend-studio' }]
  },
  {
    id: 'kb-ai-ml-knowledge',
    title: 'AI, Machine Learning, Deep Learning & LLM Engineering',
    category: 'ai_ml',
    publicScope: 'public',
    sourceRef: 'src/data/verified/expertise.ts#machine-learning,deep-learning,genai-llm',
    verifiedStatus: 'owner_supplied',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'ai',
      'ml',
      'machine',
      'learning',
      'deep',
      'neural',
      'network',
      'transformer',
      'transformers',
      'llm',
      'llms',
      'quantization',
      'lora',
      'qlora',
      'vram',
      'attention',
      'xgboost',
      'lightgbm',
      'cnn',
      'resnet',
      'lstm',
      'rag',
      'agent',
      'agents',
      'mcp'
    ],
    phraseBoosts: ['ai engineering skills', 'machine learning', 'deep learning', 'llm engineering', 'rag experience'],
    summary:
      'Domains C–H span Supervised ML, Deep Learning (ANN/CNN/RNN/Transformers), GenAI & LLM inference/quantization, Hybrid RAG, Bounded Agents & MCP, and AI Safety.',
    content:
      'Kundan’s AI engineering scope spans five domains in About Me (C–H): (C) Supervised/ensemble ML & validation; (D) Deep Learning (optimization, CNNs/ResNet, LSTMs, Autoencoders/Diffusion, Self-Attention & Transformers); (E) Generative AI & LLM Engineering (Tokenization, Context Windows, Prompt/Tool Calling, LoRA/QLoRA exploring, 4-bit/8-bit Quantization, KV Cache, Ollama/vLLM exploring); (F) Hybrid RAG (chunking, cosine similarity, BM25+vector RRF, reranking, RAGAS/GraphRAG exploring); and (G–H) Bounded ReAct Agents, MCP, Human-in-the-Loop, Prompt-Injection Defence & Retrieval Evaluation.',
    statusDisclosure:
      'Interactive Labs (RAG Studio, Agent Lab, LLM Lab) are deterministic client-side demonstrations without live external LLM billing.',
    actions: [
      { label: 'Open RAG Studio', actionType: 'open_app', appId: 'rag-lab' },
      { label: 'Open Agent Lab', actionType: 'open_app', appId: 'agent-mcp-studio' },
      { label: 'Open LLM Lab', actionType: 'open_app', appId: 'llm-studio' }
    ]
  },
  {
    id: 'kb-rag-experience',
    title: 'RAG Pipeline Architecture & Evaluation Concepts',
    category: 'ai_ml',
    publicScope: 'public',
    sourceRef: 'src/lib/ragEngine.ts',
    verifiedStatus: 'local_demo',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'rag',
      'retrieval',
      'augmented',
      'generation',
      'hybrid',
      'bm25',
      'vector',
      'rrf',
      'rerank',
      'reranking',
      'chunk',
      'chunking',
      'overlap',
      'citations',
      'grounding',
      'delimiter'
    ],
    phraseBoosts: ['rag experience', 'rag pipeline', 'rag studio', 'rag lab', 'hybrid search'],
    summary:
      'Demonstrates word-window chunking with overlap, BM25 keyword + concept-vector fusion (RRF), reranking, XML delimiter isolation, and retrieval metrics in RAG Studio.',
    content:
      'In RAG Studio, visitors can inspect how retrieval works end-to-end on this portfolio: configurable chunk size/overlap, Keyword vs Concept-Vector vs Hybrid Reciprocal Rank Fusion (RRF), top-candidate reranking boosts, calibrated refusal below similarity thresholds, and XML-delimited context isolation separating untrusted document text from instructions. In AssetFlow AI screenshots, a Local Deterministic DB/RAG Fallback mode is shown while GEMINI_API_KEY is unset.',
    statusDisclosure:
      'RAG Studio executes locally and deterministically in browser memory without neural API calls; AssetFlow AI RAG backend code remains pending repo verification.',
    actions: [
      { label: 'Open RAG Studio', actionType: 'open_app', appId: 'rag-lab' },
      { label: 'Inspect Expertise (Domain F)', actionType: 'open_app', appId: 'about' }
    ]
  },
  {
    id: 'kb-backend-devops',
    title: 'Backend System Design, Security & DevOps Basics',
    category: 'backend',
    publicScope: 'public',
    sourceRef: 'src/data/verified/expertise.ts#backend,infra-devops',
    verifiedStatus: 'local_demo',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'backend',
      'api',
      'rest',
      'jwt',
      'rbac',
      'auth',
      'authorization',
      'cache',
      'redis',
      'queue',
      'dlq',
      'rate',
      'limiting',
      'websocket',
      'sse',
      'devops',
      'docker',
      'nginx',
      'linux',
      'cicd',
      'studio'
    ],
    phraseBoosts: ['backend studio', 'backend engineering', 'system design', 'devops basics'],
    summary:
      'Backend Engineering & DevOps Basics cover FastAPI/Flask APIs, JWT/RBAC auth, async queues, PostgreSQL/Redis patterns, Docker, Linux/Nginx, and CI/CD.',
    content:
      'Backend & System Design Studio interactively simulates six core backend workflows: (1) REST lifecycle & HTTP 401 vs 403 JWT/RBAC enforcement; (2) RFC 7807 Problem Details validation; (3) PostgreSQL B-tree indexing & Redis cache-aside TTL expiration; (4) async background jobs with retry & Dead-Letter Queue; (5) token-bucket rate limiting; and (6) DevOps basics (multi-stage Docker, Nginx reverse proxy & TLS, CI/CD & Pytest).',
    statusDisclosure: 'Backend Studio simulations are educational client-side models — no live database or backend server runs in Release 1.',
    actions: [{ label: 'Open Backend Studio', actionType: 'open_app', appId: 'backend-studio' }]
  },
  {
    id: 'kb-project-assetflow',
    title: 'AssetFlow AI (Status: IN PROGRESS — Group Minor Project)',
    category: 'project',
    publicScope: 'public',
    sourceRef: 'src/data/verified/candidateCaseStudies.ts#assetflow-ai',
    verifiedStatus: 'in_progress',
    lastVerifiedDate: assetFlowStudy?.evidenceAndScreenshots.lastVerifiedDate ?? '2026-12-29',
    keywords: [
      'assetflow',
      'asset',
      'flow',
      'minor',
      'group',
      'render',
      'inventory',
      '3d',
      'pcb',
      'copilot',
      'barcode',
      'allocation',
      'rbac'
    ],
    phraseBoosts: ['assetflow ai', 'explain assetflow', 'asset management'],
    summary:
      'Group minor project currently IN PROGRESS with a Render frontend staging preview and 5 UI screenshots; backend persistence & full source repo audit pending.',
    content:
      assetFlowStudy !== undefined
        ? `${assetFlowStudy.problemStatement} Objective: ${assetFlowStudy.objective} Confirmed visual evidence today consists of 5 owner-supplied staging UI screenshots (Sign-In, Executive Overview Dashboard, 3D Hardware & Motherboard Lab, Requests & Fulfilment with AI Copilot overlay, and AI & Predictive Intelligence explicitly showing "Local Deterministic DB/RAG Fallback" when GEMINI_API_KEY is unset) and the Render URL (${OWNER_CONTACTS.assetFlowLiveUrl}). Source-level backend persistence, enforced RBAC, barcode scanning, and ML/RAG implementations remain unverified pending repository inspection.`
        : 'AssetFlow AI is an in-progress group minor project with 5 owner-supplied staging UI screenshots and a Render frontend preview.',
    statusDisclosure:
      'Status: IN PROGRESS (Draft Candidate) — NOT promoted to verifiedProjects until source repo history, backend persistence, and evaluations are audited.',
    actions: [{ label: 'Open AssetFlow Case Study', actionType: 'open_app', appId: 'projects' }]
  },
  {
    id: 'kb-project-nexroute',
    title: 'SIH Next Route / NexRoute (Status: PROTOTYPE — Google Colab QPSO)',
    category: 'project',
    publicScope: 'public',
    sourceRef: 'src/data/verified/candidateCaseStudies.ts#sih-next-route',
    verifiedStatus: 'prototype',
    lastVerifiedDate: nexRouteStudy?.evidenceAndScreenshots.lastVerifiedDate ?? '2026-12-28',
    keywords: [
      'nexroute',
      'nextroute',
      'next',
      'route',
      'sih',
      'smart',
      'india',
      'hackathon',
      'qpso',
      'quantum',
      'swarm',
      'colab',
      'vrp',
      'traffic',
      'routing',
      'optimization'
    ],
    phraseBoosts: ['tell me about nexroute', 'sih next route', 'next route', 'particle swarm', 'smart india hackathon'],
    summary:
      'Smart India Hackathon PROTOTYPE exploring Quantum Particle Swarm Optimization (QPSO) over weighted VRP graphs in Google Colab; not deployed as a live app.',
    content:
      nexRouteStudy !== undefined
        ? `${nexRouteStudy.objective} Built by Team NEXROUTE around Quantum Particle Swarm Optimization (QPSO) weighted-graph routing runs in Google Colab (${nexRouteStudy.repositoryUrl ?? ''}). Current state is strictly PROTOTYPE: no live routing web backend is deployed, and quantitative convergence/benchmark tables vs classical solvers remain pending notebook output verification.`
        : 'SIH Next Route (NexRoute) is an early-stage Google Colab QPSO routing prototype.',
    statusDisclosure:
      'Status: PROTOTYPE (Not Deployed) — Participation & Nomination certificates linked in Resume; NEVER claimed as a national final winner.',
    actions: [
      { label: 'Inspect Case Study', actionType: 'open_app', appId: 'projects' },
      { label: 'View SIH Recognition & Certificates', actionType: 'open_app', appId: 'resume' }
    ]
  },
  {
    id: 'kb-projects-governance',
    title: 'Portfolio Projects Overview & Verification Gate',
    category: 'project',
    publicScope: 'public',
    sourceRef: 'src/data/verified/shell.ts#PORTFOLIO_FOUNDATION',
    verifiedStatus: 'owner_supplied',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'project',
      'projects',
      'verified',
      'finished',
      'completed',
      'case',
      'studies',
      'study',
      'status',
      'statuses',
      'count'
    ],
    phraseBoosts: ['what projects', 'show projects', 'worked on', 'verified projects', 'projects'],
    summary: `verifiedProjects count is ${PORTFOLIO_FOUNDATION.verifiedProjects.length}; 2 candidate case studies are documented honestly with explicit status badges.`,
    content: `Under strict portfolio integrity governance, verifiedProjects is currently ${PORTFOLIO_FOUNDATION.verifiedProjects.length} (none promoted as finished/production-verified yet). Two candidate studies appear in Project Studio: (1) AssetFlow AI [IN PROGRESS] — group minor project with 5 UI screenshots & Render preview; and (2) SIH Next Route (NexRoute) [PROTOTYPE] — Google Colab QPSO VRP optimization research prototype. Unfinished ideas (such as Text-to-SQL or Retrium OS) are excluded.`,
    statusDisclosure: 'Verified-Project Gate Active: repository links alone never label a prototype as deployed or finished.',
    actions: [{ label: 'Open Project Studio', actionType: 'open_app', appId: 'projects' }]
  },
  {
    id: 'kb-achievements-sih',
    title: 'Verified Achievements — Smart India Hackathon (Team NEXROUTE)',
    category: 'achievement',
    publicScope: 'public',
    sourceRef: 'src/data/verified/shell.ts#OWNER_ACHIEVEMENTS',
    verifiedStatus: 'verified_link',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'achievement',
      'achievements',
      'award',
      'awards',
      'certificate',
      'certificates',
      'sih',
      'nomination',
      'participation',
      'second',
      'place',
      'team',
      'nexroute'
    ],
    phraseBoosts: ['sih certificates', 'verified achievements', 'internal round', 'smart india hackathon'],
    summary:
      sihAchievement !== undefined
        ? `${sihAchievement.title}: ${sihAchievement.distinction}`
        : 'Team NEXROUTE internal SIH round selection & national nomination.',
    content:
      sihAchievement !== undefined
        ? `${sihAchievement.title}. Distinction: ${sihAchievement.distinction}. Scope clarification: ${sihAchievement.scopeNote}`
        : 'Includes SIH Participation and Nomination certificates inside the linked SIH Certificates folder.',
    statusDisclosure: 'Verified external Google Drive folder links provided in Resume & Achievements; never inflated beyond internal selection.',
    actions: [{ label: 'Open Resume & SIH Certificates', actionType: 'open_app', appId: 'resume' }]
  },
  {
    id: 'kb-workspace-guide',
    title: 'Personal Developer OS — Workspace Applications & Walkthrough Guide',
    category: 'workspace',
    publicScope: 'public',
    sourceRef: 'src/os/registry.ts & src/data/verified/tourSteps.ts',
    verifiedStatus: 'owner_supplied',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'workspace',
      'os',
      'desktop',
      'walkthrough',
      'guide',
      'navigate',
      'navigation',
      'apps',
      'applications',
      'tour',
      'terminal',
      'personal',
      'games',
      'music',
      'spotify',
      'window',
      'dock'
    ],
    phraseBoosts: ['guide me through', 'explain this workspace', 'portfolio tour', 'how to use', 'what apps'],
    summary: `Personal Developer OS houses 9 canonical applications inside an interactive Warm Tactile desktop with overlapping windows, Floating Dock, Quick Launcher (Ctrl+K), and a 9-step Guided Tour.`,
    content: `This desktop OS organizes Kundan’s portfolio into 9 canonical apps: (1) About Me (Finder bio, education, Domains A–I skills & dot-matrix portrait); (2) Projects (Project Studio with status filters & AssetFlow screenshots); (3) Resume (temporary PDF download & SIH certificates); (4) Terminal (safe allowlisted portfolio-sh commands: help, about, projects, skills, backend, ai, resume, contact, open <app>, clear); (5) Backend Studio (API, RBAC, Redis, queues & DevOps); (6) RAG Studio (hybrid BM25+vector RRF explorer); (7) Agent Lab (ReAct & MCP schema guardrails); (8) LLM Lab (tokenization, attention & VRAM estimator); and (9) Personal Corner (Snake, Memory Match, 2048 & Spotify playlist). ${PORTFOLIO_TOUR_STEPS.length} guided tour steps are also available.`,
    statusDisclosure: 'All 9 applications run safely client-side on static S3/CloudFront hosting without backend shell access.',
    actions: [
      { label: 'Start 9-Step Guided Tour', actionType: 'start_tour' },
      { label: 'Open Terminal (portfolio-sh)', actionType: 'open_app', appId: 'terminal' },
      { label: 'Open Personal Corner', actionType: 'open_app', appId: 'personal' }
    ]
  },
  {
    id: 'kb-recruiter-faq',
    title: 'Recruiter FAQs — Honesty Policy, Simulations & Readiness',
    category: 'faq',
    publicScope: 'public',
    sourceRef: 'src/data/verified/shell.ts & src/data/verified/profile.ts',
    verifiedStatus: 'owner_supplied',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'faq',
      'recruiter',
      'hiring',
      'internship',
      'why',
      'simulated',
      'real',
      'live',
      'mock',
      'honesty',
      'work',
      'experience',
      'employment'
    ],
    phraseBoosts: ['recruiter faq', 'employment history', 'work experience', 'is this real ai'],
    summary:
      'Explains why verifiedProjects is 0, how AI labs differ from live paid inference, and that no prior corporate employment or unverified metrics are claimed.',
    content:
      'Recruiter transparency summary: (1) No full-time corporate employment history is documented — Kundan is a B.Tech CSE 2027 student showcasing academic, hackathon, and architecture work; (2) Project Studio keeps verifiedProjects at 0 until full codebases and benchmarks are attached; (3) RAG Studio, Agent Lab, LLM Lab, Backend Studio, Terminal, and this Portfolio Assistant run deterministically on the client until a server-side API Gateway + Lambda backend is enabled; (4) Personal Corner preserves hobbies/interests slots cleanly marked pending while offering offline Snake, Memory Match, 2048, and a Spotify embed.',
    statusDisclosure: 'Strict no-fabrication policy: missing employment, CGPA, or benchmark details are never guessed.',
    actions: [
      { label: 'Open Project Studio', actionType: 'open_app', appId: 'projects' },
      { label: 'Open Resume & Certificates', actionType: 'open_app', appId: 'resume' }
    ]
  },
  {
    id: 'kb-contact-resume',
    title: 'Resume PDF Download & Verified Contact Channels',
    category: 'contact_resume',
    publicScope: 'public',
    sourceRef: 'src/data/verified/shell.ts#OWNER_CONTACTS',
    verifiedStatus: 'verified_link',
    lastVerifiedDate: '2026-12-30',
    keywords: [
      'resume',
      'cv',
      'pdf',
      'download',
      'contact',
      'email',
      'mail',
      'linkedin',
      'github',
      'reach',
      'hire',
      'connect',
      'link',
      'links',
      'playlist',
      'spotify'
    ],
    phraseBoosts: ['find his resume', 'download resume', 'contact kundan', 'linkedin profile', 'github link'],
    summary: `Temporary resume (${OWNER_CONTACTS.resumeDownloadFilename}) and verified channels: Email (${OWNER_CONTACTS.email}), GitHub, LinkedIn, and SIH Certificates.`,
    content: `You can download ${OWNER_CONTACTS.resumeDownloadFilename} inside the Resume & Achievements window (a temporary earlier resume snapshot while Kundan prepares a revised AI/ML & Backend version) and access verified SIH Participation & Nomination certificates there. Confirmed contact channels are Email: ${OWNER_CONTACTS.email}, GitHub: ${OWNER_CONTACTS.githubUrl}, Portfolio Repository: ${OWNER_CONTACTS.portfolioRepositoryUrl}, and LinkedIn: ${OWNER_CONTACTS.linkedinUrl}. Spotify coding playlist configured in Personal Corner: ${SPOTIFY_PLAYLIST_CONFIG.playlistUrl ?? 'pending'}. Profile display: ${OWNER_PROFILE_CONFIG.displayName ?? 'Kundan Kumar'}.`,
    statusDisclosure: 'Resume PDF is an intentionally labeled temporary snapshot replaceable at the same static path without code edits.',
    actions: [
      { label: 'Open Resume & Achievements', actionType: 'open_app', appId: 'resume' },
      { label: 'Open Quick Contact Channels', actionType: 'open_contact' }
    ]
  }
];
