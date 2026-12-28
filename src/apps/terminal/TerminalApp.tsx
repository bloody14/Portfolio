export function TerminalApp() {
  return (
    <div className="rounded-[var(--radius-control)] border-2 border-[var(--color-border-strong)] bg-[var(--color-terminal-bg)] p-4 font-mono text-sm text-[var(--color-terminal-fg)]">
      <p className="text-[var(--color-terminal-prompt)]">portfolio-sh v0.1.0 (simulated allowlist foundation)</p>
      <p className="text-[var(--color-terminal-accent)]">Release 2 terminal command registry will attach here.</p>
    </div>
  );
}
