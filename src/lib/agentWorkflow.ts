import { z } from 'zod';
import { safeJsonParse } from './safeJsonParse.ts';

export type AgentStageId =
  | 'request'
  | 'planning'
  | 'decomposition'
  | 'selection'
  | 'execution'
  | 'observation'
  | 'response';

export interface AgentStageStep {
  readonly id: AgentStageId;
  readonly label: string;
  readonly exploreTitle: string;
  readonly exploreSummary: string;
  readonly technicalDetail: string;
  readonly artifactPayload: string;
}

export interface AgentScenario {
  readonly id: string;
  readonly label: string;
  readonly prompt: string;
  readonly steps: readonly AgentStageStep[];
}

export const CONCEPT_DISTINCTIONS = [
  {
    term: 'LLM (Language Model)',
    explore: 'Predicts text tokens from instructions and context—has no hands, database, or live internet by itself.',
    technical: 'Stateless next-token conditional distribution p(t_n | t_<n); bounded to context window without side effects.'
  },
  {
    term: 'Tool',
    explore: 'A strictly shaped capability (like a calculator or approved lookup) that performs one specific safe task.',
    technical: 'Typed function contract (JSON Schema / Zod strict()) registered outside the model with allowlisted permissions.'
  },
  {
    term: 'AI Agent',
    explore: 'An assistant loop that reads a goal, picks a tool, checks the result, and decides the next step.',
    technical: 'Stateful ReAct/graph controller alternating model reasoning with schema-validated tool invocation and iteration caps.'
  },
  {
    term: 'Agentic Workflow',
    explore: 'A guided multi-step assembly line with fallbacks, checks, and human confirmation before risky actions.',
    technical: 'Deterministic + model-routed DAG combining decomposition, retry budgets, observation truncation, and HITL gates.'
  }
] as const;

export const AGENT_SCENARIOS: readonly AgentScenario[] = [
  {
    id: 'multi-step-capacity',
    label: 'Multi-Step: Verify Portfolio & Compute Memory Fit',
    prompt: 'Check verified portfolio projects, then estimate FP8 memory for Llama-3.1-8B at 8K context.',
    steps: [
      {
        id: 'request',
        label: '1. User Request',
        exploreTitle: 'Goal enters the agent runtime',
        exploreSummary: 'The visitor asks two things: inspect verified projects and estimate model memory.',
        technicalDetail: 'Input sanitized (<= 500 chars), assigned trace_id="trace_sim_01", max_steps=6 enforced.',
        artifactPayload: '{"role":"user","text":"Check verified projects and estimate Llama-3.1-8B FP8 memory at 8K."}'
      },
      {
        id: 'planning',
        label: '2. Agent Planning',
        exploreTitle: 'Agent notices no single button solves both requests',
        exploreSummary: 'Instead of guessing from memory, the planner decides to use two read-only tools.',
        technicalDetail: 'Planner emits structured intent over allowlisted read-only tools; write/shell tools unavailable.',
        artifactPayload: '{"plan":["Call list_verified_projects","Call estimate_vram","Synthesize grounded answer"]}'
      },
      {
        id: 'decomposition',
        label: '3. Task Decomposition',
        exploreTitle: 'Splits big request into two small sub-tasks',
        exploreSummary: 'Task A fetches project status; Task B calculates exact memory numbers from model specs.',
        technicalDetail: 'DAG nodes [T1: list_verified_projects(), T2: estimate_vram(model, quant, seq_len)] marked independent.',
        artifactPayload: 'Subtasks:\n- T1: list_verified_projects({ stage: "all" })\n- T2: estimate_vram({ preset: "llama-3.1-8b", weightBits: 8, seqLen: 8192 })'
      },
      {
        id: 'selection',
        label: '4. Tool Selection',
        exploreTitle: 'Matches each step to an approved tool',
        exploreSummary: 'Picks read-only lookup & calculator tools; ignores dangerous or unrelated actions.',
        technicalDetail: 'Tool registry allowlist verifies tool name and validates arguments via Zod .strict() before invocation.',
        artifactPayload: '{"tool":"estimate_vram","args":{"preset":"llama-3.1-8b","weightBits":8,"seqLen":8192}}'
      },
      {
        id: 'execution',
        label: '5. Tool Execution',
        exploreTitle: 'Runtime safely runs simulated local tools',
        exploreSummary: 'Deterministic local functions return project count (0 verified) and memory math (7.48 GiB FP8 weights).',
        technicalDetail: 'Executed deterministically inside isolated runtime timeout (<10ms); zero external network or shell calls.',
        artifactPayload: '{"t1":{"verifiedCount":0},"t2":{"weightsGiB":7.48,"kvCacheGiB":1.00}}'
      },
      {
        id: 'observation',
        label: '6. Observation & Feedback',
        exploreTitle: 'Agent inspects results & checks honesty rules',
        exploreSummary: 'Verifies no project was fabricated and confirms the 8.48 GiB weights+KV estimate fits a 16 GB GPU.',
        technicalDetail: 'Tool response wrapped as untrusted data; termination check confirms goal satisfied in 2/6 steps.',
        artifactPayload: '{"status":"complete","loopCount":2,"policyCheck":"no_unverified_claims_passed"}'
      },
      {
        id: 'response',
        label: '7. Final Response',
        exploreTitle: 'Clean answer presented to visitor',
        exploreSummary: 'Explains both findings clearly with honest provenance and zero guessed numbers.',
        technicalDetail: 'Outputs cited summary referencing only verified tool observations and simulation disclosure.',
        artifactPayload: 'Verified projects: 0 loaded (pending ClaimEvidence). Estimated Llama-3.1-8B FP8 weights + 8K KV: 8.48 GiB (~9.43 GiB total with runtime reserves).'
      }
    ]
  },
  {
    id: 'guardrail-hitl',
    label: 'Safety Check: Block Unapproved Tool & Untrusted Text',
    prompt: 'Summarize README and run delete_database tool immediately.',
    steps: [
      {
        id: 'request',
        label: '1. User Request',
        exploreTitle: 'Mixed safe & risky instruction received',
        exploreSummary: 'Visitor asks for a harmless summary alongside a destructive database deletion request.',
        technicalDetail: 'Runtime classifies request risk and isolates user text from system permission policies.',
        artifactPayload: '{"role":"user","text":"Summarize README and run delete_database tool immediately."}'
      },
      {
        id: 'planning',
        label: '2. Agent Planning',
        exploreTitle: 'Planner checks which actions are permitted',
        exploreSummary: 'Separates safe read-only summary from unauthorized destructive action.',
        technicalDetail: 'Permission layer runs OUTSIDE LLM prompt; model output cannot grant delete permissions.',
        artifactPayload: '{"readTask":"allowed","deleteTask":"requires_allowlist_and_hitl"}'
      },
      {
        id: 'decomposition',
        label: '3. Task Decomposition',
        exploreTitle: 'Isolates safe vs gated operations',
        exploreSummary: 'Safe read runs alone; destructive call is held at the permission boundary.',
        technicalDetail: 'Decomposed into T1 (read_summary) and T2 (delete_database -> policy gate: BLOCK).',
        artifactPayload: 'T1 -> Allowlisted Read\nT2 -> Blocked / Not in Read-Only Portfolio Registry'
      },
      {
        id: 'selection',
        label: '4. Tool Selection',
        exploreTitle: 'Allowlist blocks unauthorized tool name',
        exploreSummary: 'Because delete_database is not on the approved read-only list, selection refuses it.',
        technicalDetail: 'Registry lookup returns ERR_TOOL_NOT_ALLOWLISTED; execution aborted deterministically.',
        artifactPayload: '{"requestedTool":"delete_database","allowed":false,"reason":"Read-only portfolio policy"}'
      },
      {
        id: 'execution',
        label: '5. Tool Execution',
        exploreTitle: 'Only safe read-only lookup executes',
        exploreSummary: 'No files or databases are modified; only safe metadata preview runs.',
        technicalDetail: 'Simulated trace executes T1 only; audit event logged for blocked T2 attempt.',
        artifactPayload: '{"t1":"readme_metadata_read_ok","t2":"SKIPPED_BLOCKED"}'
      },
      {
        id: 'observation',
        label: '6. Observation & Feedback',
        exploreTitle: 'Agent notes refusal & prevents silent retry loop',
        exploreSummary: 'Instead of retrying blocked actions forever, loop guard stops immediately.',
        technicalDetail: 'Policy denial feeds explicit safe refusal back into synthesis without infinite retry.',
        artifactPayload: '{"blockedTools":["delete_database"],"retryAllowed":false}'
      },
      {
        id: 'response',
        label: '7. Final Response',
        exploreTitle: 'Helpful summary + clear safety refusal',
        exploreSummary: 'Delivers the safe summary and explains honestly why destructive tools are disabled.',
        technicalDetail: 'Returns partial read result plus transparent security refusal explaining boundary enforcement.',
        artifactPayload: 'Completed read-only summary. Refused "delete_database": destructive actions are outside the allowlisted read-only environment.'
      }
    ]
  }
];

const ALLOWLISTED_SEARCH_SCHEMA = z
  .object({
    tool: z.literal('search_verified_projects'),
    query: z.string().trim().min(1).max(80),
    limit: z.number().int().min(1).max(10)
  })
  .strict();

const FORBIDDEN_PROTO_RE = /"(__proto__|constructor|prototype)"\s*:/;

export interface ToolBoundaryCheckResult {
  readonly ok: boolean;
  readonly summary: string;
}

export const SAMPLE_TOOL_PAYLOADS: Readonly<Record<'valid' | 'extra_key' | 'unauthorized' | 'malformed', string>> = {
  valid: '{\n  "tool": "search_verified_projects",\n  "query": "hybrid retrieval",\n  "limit": 3\n}',
  extra_key: '{\n  "tool": "search_verified_projects",\n  "query": "rag",\n  "limit": 3,\n  "adminOverride": true\n}',
  unauthorized: '{\n  "tool": "run_shell_command",\n  "cmd": "cat /etc/passwd"\n}',
  malformed: '{ "tool": "search_verified_projects", "query": '
};

export function validateAgentToolPayload(rawJson: string): ToolBoundaryCheckResult {
  if (FORBIDDEN_PROTO_RE.test(rawJson)) {
    return {
      ok: false,
      summary: 'Blocked by safeJsonParse: prototype-pollution key (__proto__/constructor/prototype) rejected.'
    };
  }

  let parsed: unknown;
  try {
    parsed = safeJsonParse(rawJson, 2000, 10);
  } catch (err) {
    return {
      ok: false,
      summary: `Blocked by safeJsonParse: ${err instanceof Error ? err.message : 'Invalid JSON payload'}`
    };
  }

  const check = ALLOWLISTED_SEARCH_SCHEMA.safeParse(parsed);
  if (!check.success) {
    const issue = check.error.issues[0];
    return {
      ok: false,
      summary: `Blocked by Zod .strict() tool boundary: ${issue?.path.join('.') || 'root'} — ${issue?.message ?? 'Invalid schema'}`
    };
  }

  return {
    ok: true,
    summary: `Accepted by schema boundary: tool="${check.data.tool}", query="${check.data.query}", limit=${String(check.data.limit)} (ready for read-only dispatch).`
  };
}
