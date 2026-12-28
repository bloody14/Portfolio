import { useState } from 'react';
import {
  AGENT_SCENARIOS,
  CONCEPT_DISTINCTIONS,
  SAMPLE_TOOL_PAYLOADS,
  validateAgentToolPayload,
  type AgentStageId
} from '../../lib/agentWorkflow.ts';
import type { AppId } from '../../data/verified/types.ts';
import { StudioChrome, type StudioMode } from './StudioChrome.tsx';

export interface AgentLabAppProps {
  readonly onOpenApp?: ((id: AppId) => void) | undefined;
}

export function AgentLabApp({ onOpenApp }: AgentLabAppProps) {
  const [mode, setMode] = useState<StudioMode>('explore');
  const [scenarioId, setScenarioId] = useState<string>(AGENT_SCENARIOS[0]!.id);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [toolPayload, setToolPayload] = useState<string>(SAMPLE_TOOL_PAYLOADS.valid);

  const scenario = AGENT_SCENARIOS.find((s) => s.id === scenarioId) ?? AGENT_SCENARIOS[0]!;
  const activeStep = scenario.steps[activeStepIdx] ?? scenario.steps[0]!;
  const boundaryCheck = validateAgentToolPayload(toolPayload);

  const handleSelectScenario = (id: string) => {
    setScenarioId(id);
    setActiveStepIdx(0);
  };

  const handleRunSampleExecution = () => {
    setActiveStepIdx(scenario.steps.length - 1);
  };

  const handleStepNext = () => {
    setActiveStepIdx((cur) => Math.min(scenario.steps.length - 1, cur + 1));
  };

  const selectStageById = (stageId: AgentStageId) => {
    const idx = scenario.steps.findIndex((step) => step.id === stageId);
    if (idx !== -1) {
      setActiveStepIdx(idx);
    }
  };

  return (
    <StudioChrome
      title="Agent Lab — Workflows, Planning & Tool Boundaries"
      integrityNote="Simulated Agent Execution & Working Zod Tool Boundary Check"
      mode={mode}
      onChangeMode={setMode}
      onOpenApp={onOpenApp}
    >
      <section aria-label="Core Agent Concepts" className="grid gap-2.5 sm:grid-cols-2">
        {CONCEPT_DISTINCTIONS.map((item) => (
          <div
            key={item.term}
            className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/70 p-2.5"
          >
            <h3 className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">{item.term}</h3>
            <p className="mt-1 text-xs leading-snug text-[var(--color-ink-primary)]">
              {mode === 'explore' ? item.explore : item.technical}
            </p>
          </div>
        ))}
      </section>

      <section
        aria-label="Interactive Agent Workflow Explorer"
        className="space-y-3 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {AGENT_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectScenario(sc.id)}
                className={`rounded-[4px] border px-2.5 py-1 font-mono text-xs font-semibold ${
                  sc.id === scenario.id
                    ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] shadow-[1px_1px_0px_#2B2723]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={handleRunSampleExecution}
              className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]"
            >
              Run Sample Execution
            </button>
            <button
              type="button"
              onClick={handleStepNext}
              disabled={activeStepIdx >= scenario.steps.length - 1}
              className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-2.5 py-1 font-mono text-xs font-semibold disabled:opacity-50"
            >
              Step Next
            </button>
            <button
              type="button"
              onClick={() => setActiveStepIdx(0)}
              className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2.5 py-1 font-mono text-xs font-semibold"
            >
              Reset
            </button>
          </div>
        </div>

        <p className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] px-2.5 py-1.5 font-mono text-xs text-[var(--color-ink-primary)]">
          Prompt: &quot;{scenario.prompt}&quot;
        </p>

        <div aria-label="Agent Workflow Stages" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-7">
          {scenario.steps.map((step, idx) => {
            const isActive = idx === activeStepIdx;
            const isCompleted = idx <= activeStepIdx;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => selectStageById(step.id)}
                aria-current={isActive ? 'step' : undefined}
                className={`rounded-[5px] border px-2 py-2 text-left font-mono text-[11px] font-bold transition-colors ${
                  isActive
                    ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                    : isCompleted
                      ? 'border-[var(--color-border-strong)] bg-[var(--color-sage-tint)] text-[var(--color-ink-primary)]'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]/60 text-[var(--color-ink-secondary)]'
                }`}
              >
                {step.label}
              </button>
            );
          })}
        </div>

        <div className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/55 p-3">
          <p className="font-sans text-sm font-bold text-[var(--color-ink-primary)]">{activeStep.exploreTitle}</p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-primary)]">
            {mode === 'explore' ? activeStep.exploreSummary : activeStep.technicalDetail}
          </p>
          <pre className="mt-2 overflow-x-auto rounded-[4px] border border-[var(--color-border-strong)] bg-[#1B1D1B] p-2.5 font-mono text-[11px] text-[#F2EDE0]">
            {activeStep.artifactPayload}
          </pre>
        </div>
      </section>

      {mode === 'technical' ? (
        <section
          aria-label="Tool Calling & Schema Boundary Sandbox"
          className="space-y-2.5 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/65 p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-mono text-xs font-bold uppercase text-[var(--color-teal-primary)]">
              Live Zod .strict() & safeJsonParse Tool Boundary Sandbox
            </h3>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { key: 'valid', label: 'Valid Call' },
                  { key: 'extra_key', label: 'Extra Field' },
                  { key: 'unauthorized', label: 'Disallowed Tool' },
                  { key: 'malformed', label: 'Malformed JSON' }
                ] as const
              ).map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => setToolPayload(SAMPLE_TOOL_PAYLOADS[preset.key])}
                  className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-mono text-[11px] font-semibold hover:bg-[var(--color-teal-tint)]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <label htmlFor="agent-tool-payload" className="sr-only">
            Tool Call JSON Payload
          </label>
          <textarea
            id="agent-tool-payload"
            rows={4}
            maxLength={2000}
            value={toolPayload}
            onChange={(e) => setToolPayload(e.target.value)}
            className="w-full rounded-[4px] border border-[var(--color-border-strong)] bg-[#1B1D1B] p-2.5 font-mono text-xs text-[#F2EDE0] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-ochre-folder)]"
          />

          <div
            role="status"
            className={`rounded-[4px] border px-3 py-2 font-mono text-xs font-semibold ${
              boundaryCheck.ok
                ? 'border-[var(--color-border-strong)] bg-[var(--color-sage-tint)] text-[var(--color-ink-primary)]'
                : 'border-[var(--color-terracotta)] bg-[#F9E3DF] text-[var(--color-terracotta-text)]'
            }`}
          >
            {boundaryCheck.summary}
          </div>
        </section>
      ) : null}
    </StudioChrome>
  );
}
