import { DRAFT_PROJECT_CASE_STUDIES } from '../data/verified/candidateCaseStudies.ts';
import { OWNER_ACHIEVEMENTS, OWNER_CONTACTS, OWNER_IDENTITY, PORTFOLIO_FOUNDATION } from '../data/verified/shell.ts';
import type { AppId } from '../data/verified/types.ts';

export const MAX_TERMINAL_INPUT_CHARS = 256;
export const MAX_OUTPUT_LINES = 200;
export const MAX_LINE_CHARS = 1000;
export const MAX_HISTORY_ENTRIES = 50;

export interface TerminalLine {
  readonly id: string;
  readonly kind: 'prompt' | 'info' | 'accent' | 'warn' | 'error';
  readonly text: string;
}

export type TerminalEffect =
  | { readonly type: 'none' }
  | { readonly type: 'clear' }
  | { readonly type: 'open_app'; readonly appId: AppId }
  | { readonly type: 'open_contact' };

export interface TerminalCommandResult {
  readonly lines: readonly Omit<TerminalLine, 'id'>[];
  readonly effect: TerminalEffect;
}

const SHELL_METACHAR_PATTERN = /[;|&`$<>\\()%]/;

const OPEN_ALIASES: ReadonlyMap<string, AppId> = Object.freeze(
  new Map<string, AppId>([
    ['about', 'about'],
    ['projects', 'projects'],
    ['resume', 'resume'],
    ['terminal', 'terminal'],
    ['backend', 'backend-studio'],
    ['backend-studio', 'backend-studio'],
    ['sysdesign', 'backend-studio'],
    ['system-design', 'backend-studio'],
    ['rag', 'rag-lab'],
    ['rag-lab', 'rag-lab'],
    ['agents', 'agent-mcp-studio'],
    ['mcp', 'agent-mcp-studio'],
    ['agent-mcp-studio', 'agent-mcp-studio'],
    ['llm', 'llm-studio'],
    ['llm-studio', 'llm-studio'],
    ['personal', 'personal'],
    ['games', 'personal'],
    ['music', 'personal']
  ])
);

function stripAnsiSequences(raw: string): string {
  let result = '';
  let i = 0;
  while (i < raw.length) {
    if (raw.charCodeAt(i) === 0x1b && raw.charAt(i + 1) === '[') {
      i += 2;
      while (i < raw.length) {
        const c = raw.charCodeAt(i);
        i += 1;
        if (c >= 0x40 && c <= 0x7e) {
          break;
        }
      }
      continue;
    }
    result += raw.charAt(i);
    i += 1;
  }
  return result;
}

export function sanitizeTerminalText(raw: string): string {
  const withoutAnsi = stripAnsiSequences(raw);
  let out = '';
  for (const ch of withoutAnsi) {
    const code = ch.codePointAt(0) ?? 0;
    const isControl = code <= 0x1f || (code >= 0x7f && code <= 0x9f);
    const isHiddenOrBidi =
      (code >= 0x202a && code <= 0x202e) ||
      (code >= 0x2066 && code <= 0x2069) ||
      (code >= 0x200b && code <= 0x200f) ||
      code === 0xfeff ||
      (code >= 0xe0000 && code <= 0xe007f);
    if (!isControl && !isHiddenOrBidi) {
      out += ch;
    }
  }
  return out.trim();
}

type CommandHandler = (args: readonly string[]) => TerminalCommandResult;

function buildHelpResult(): TerminalCommandResult {
  return {
    effect: { type: 'none' },
    lines: [
      { kind: 'accent', text: 'Available allowlisted portfolio-sh commands:' },
      { kind: 'info', text: '  help             Show this command directory' },
      { kind: 'info', text: '  about            Developer direction & engineering focus' },
      { kind: 'info', text: '  projects [slug]  List verified project case studies' },
      { kind: 'info', text: '  skills           Core backend, AI/ML & infrastructure stack' },
      { kind: 'info', text: '  backend          Backend & distributed systems architecture summary' },
      { kind: 'info', text: '  ai               Generative AI, RAG & MCP focus overview' },
      { kind: 'info', text: '  resume           Inspect verified resume readiness status' },
      { kind: 'info', text: '  contact          Open Quick Contact dialog' },
      { kind: 'info', text: '  open <app>       Launch window (about|projects|resume|terminal|backend|rag|agents|llm|personal)' },
      { kind: 'info', text: '  clear            Clear terminal output buffer' }
    ]
  };
}

function buildProjectsResult(args: readonly string[]): TerminalCommandResult {
  const verified = PORTFOLIO_FOUNDATION.verifiedProjects;
  const slug = args[0];

  if (slug !== undefined) {
    const matchVerified = verified.find((proj) => proj.slug === slug);
    if (matchVerified !== undefined) {
      return {
        effect: { type: 'none' },
        lines: [
          { kind: 'accent', text: `${matchVerified.title} [${matchVerified.maturityStage.toUpperCase()}]` },
          { kind: 'info', text: matchVerified.summary },
          { kind: 'info', text: `Evidence verified: ${matchVerified.evidence.lastVerifiedDate}` }
        ]
      };
    }
    const matchDraft = DRAFT_PROJECT_CASE_STUDIES.find((study) => study.slug === slug);
    if (matchDraft !== undefined) {
      return {
        effect: { type: 'none' },
        lines: [
          {
            kind: 'warn',
            text: `${matchDraft.projectName} [${matchDraft.currentDevelopmentStatus.toUpperCase()} — Draft Case Study]`
          },
          { kind: 'info', text: `Objective: ${matchDraft.objective}` },
          { kind: 'info', text: `Evaluation: ${matchDraft.evaluationAndMeasurableResults.summary}` }
        ]
      };
    }
    return {
      effect: { type: 'none' },
      lines: [{ kind: 'warn', text: `No project matched slug "${slug}".` }]
    };
  }

  return {
    effect: { type: 'none' },
    lines: [
      { kind: 'accent', text: `Published Verified Projects: ${verified.length} (strict verification gate active)` },
      { kind: 'info', text: `Staged Candidate Case Studies (${DRAFT_PROJECT_CASE_STUDIES.length}):` },
      ...DRAFT_PROJECT_CASE_STUDIES.map((study) => ({
        kind: 'info' as const,
        text: `  ${study.slug.padEnd(18, ' ')} ${study.projectName} [${study.currentDevelopmentStatus}]`
      })),
      { kind: 'info', text: 'Tip: run "open projects" to inspect Problem, Architecture & Pending Verification fields.' }
    ]
  };
}

const COMMAND_REGISTRY: ReadonlyMap<string, CommandHandler> = Object.freeze(
  new Map<string, CommandHandler>([
    ['help', () => buildHelpResult()],
    [
      'about',
      () => ({
        effect: { type: 'none' },
        lines: [
          { kind: 'accent', text: `${OWNER_IDENTITY.name} — ${OWNER_IDENTITY.roleHeadline}` },
          { kind: 'info', text: `Education: ${OWNER_IDENTITY.educationDegree}, ${OWNER_IDENTITY.university} (${OWNER_IDENTITY.graduationYear})` },
          { kind: 'info', text: `Vision: ${OWNER_IDENTITY.heroTagline}` },
          { kind: 'info', text: 'Architecture: Static-first React 19 + Vite 8 + TypeScript 6 Personal Developer OS.' }
        ]
      })
    ],
    ['projects', (args) => buildProjectsResult(args)],
    [
      'skills',
      () => ({
        effect: { type: 'none' },
        lines: [
          { kind: 'accent', text: 'Target Engineering Domains:' },
          { kind: 'info', text: '  Backend & APIs : Python, FastAPI, Flask, REST, JWT/RBAC, Async I/O, SSE/WebSockets' },
          { kind: 'info', text: '  Databases      : PostgreSQL, MySQL, SQLAlchemy, Alembic, ACID, Indexing, pgvector' },
          { kind: 'info', text: '  ML & Deep Lrn  : LightGBM, XGBoost, QPSO Optimization, CNN, RNN/LSTM, Transformers' },
          { kind: 'info', text: '  LLM, RAG & Agnt: Hybrid Search, RAG, Tool Calling, MCP, Guardrails & Evaluation' },
          { kind: 'info', text: '  DevOps Basics  : Docker, Linux, Nginx, Git/GitHub, CI/CD, Jenkins, Pytest, Postman' }
        ]
      })
    ],
    [
      'backend',
      () => ({
        effect: { type: 'none' },
        lines: [
          { kind: 'accent', text: 'Backend & System Design Studio (Interactive Client Visualizations Active):' },
          { kind: 'info', text: '  - Contract-first API design, JWT/RBAC 401 vs 403 simulation & RFC 7807 errors' },
          { kind: 'info', text: '  - Redis cache-aside, PostgreSQL B-tree indexing, DLQ retries & token-bucket limits' },
          { kind: 'info', text: '  - Tip: run "open backend" to inspect interactive Explore & Technical views.' }
        ]
      })
    ],
    [
      'ai',
      () => ({
        effect: { type: 'none' },
        lines: [
          { kind: 'accent', text: 'AI / RAG / Agent & LLM Studios (Local Interactive Workspaces Active):' },
          { kind: 'info', text: '  - RAG Studio: chunking, BM25 + concept-vector RRF retrieval & XML delimiters' },
          { kind: 'info', text: '  - Agent Lab & LLM Lab: 7-stage trace, Zod .strict() sandbox & GQA VRAM math' },
          { kind: 'info', text: '  - Tip: run "open rag", "open agents", or "open llm" to open directly.' }
        ]
      })
    ],
    [
      'resume',
      () => ({
        effect: { type: 'none' },
        lines: [
          { kind: 'accent', text: `${OWNER_IDENTITY.name} — Credentials & Achievements:` },
          { kind: 'info', text: `  Education: ${OWNER_IDENTITY.educationDegree}, ${OWNER_IDENTITY.university} (${OWNER_IDENTITY.graduationYear})` },
          { kind: 'info', text: `  SIH 2026 : ${OWNER_ACHIEVEMENTS[0]?.teamName ?? 'NEXROUTE'} — ${OWNER_ACHIEVEMENTS[0]?.distinction ?? ''}` },
          {
            kind: OWNER_CONTACTS.resumePdfUrl !== null ? 'info' : 'warn',
            text:
              OWNER_CONTACTS.resumePdfUrl !== null
                ? `  Resume PDF: ${OWNER_CONTACTS.resumePdfUrl} (${OWNER_CONTACTS.resumeDownloadFilename}) — temporary PDF active.`
                : '  Resume PDF slot reserved (download CTA stays hidden until PDF uploaded).'
          },
          { kind: 'info', text: '  Run "open resume" to view SIH Participation & Nomination certificates and temporary PDF.' }
        ]
      })
    ],
    [
      'contact',
      () => ({
        effect: { type: 'open_contact' },
        lines: [
          { kind: 'accent', text: 'Opening Quick Contact dialog...' },
          { kind: 'info', text: `  Email   : ${OWNER_CONTACTS.email}` },
          { kind: 'info', text: `  GitHub  : ${OWNER_CONTACTS.githubUrl}` },
          { kind: 'info', text: `  LinkedIn: ${OWNER_CONTACTS.linkedinUrl}` }
        ]
      })
    ],
    [
      'open',
      (args) => {
        const targetRaw = args[0]?.toLowerCase() ?? '';
        const targetApp = OPEN_ALIASES.get(targetRaw);
        if (targetApp === undefined) {
          return {
            effect: { type: 'none' },
            lines: [
              {
                kind: 'error',
                text: `Unknown app target "${targetRaw || '(empty)'}". Try: about, projects, resume, terminal, backend, rag, agents, llm, personal.`
              }
            ]
          };
        }
        return {
          effect: { type: 'open_app', appId: targetApp },
          lines: [{ kind: 'accent', text: `Launching ${targetApp}...` }]
        };
      }
    ],
    [
      'clear',
      () => ({
        effect: { type: 'clear' },
        lines: []
      })
    ]
  ])
);

export const SUPPORTED_TERMINAL_COMMANDS: readonly string[] = Object.freeze(Array.from(COMMAND_REGISTRY.keys()));

export function executeTerminalCommand(rawInput: string): TerminalCommandResult {
  if (rawInput.length > MAX_TERMINAL_INPUT_CHARS) {
    return {
      effect: { type: 'none' },
      lines: [
        {
          kind: 'error',
          text: `Input rejected: exceeds ${MAX_TERMINAL_INPUT_CHARS} character safety limit.`
        }
      ]
    };
  }

  const sanitized = sanitizeTerminalText(rawInput);
  if (sanitized.length === 0) {
    return { effect: { type: 'none' }, lines: [] };
  }

  if (SHELL_METACHAR_PATTERN.test(sanitized)) {
    return {
      effect: { type: 'none' },
      lines: [
        {
          kind: 'error',
          text: 'Blocked: shell metacharacters, command chaining, and redirections are disabled in simulated portfolio-sh.'
        }
      ]
    };
  }

  const tokens = sanitized.split(/\s+/);
  const cmdName = (tokens[0] ?? '').toLowerCase();
  const handler = COMMAND_REGISTRY.get(cmdName);

  if (handler === undefined) {
    return {
      effect: { type: 'none' },
      lines: [
        {
          kind: 'error',
          text: `Unknown command "${cmdName}". Type "help" for allowlisted commands.`
        }
      ]
    };
  }

  return handler(tokens.slice(1));
}
