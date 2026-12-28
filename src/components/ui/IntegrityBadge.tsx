import type { IntegrityTier } from '../../data/verified/types.ts';

const TIER_LABELS: Readonly<Record<IntegrityTier, string>> = {
  educational_visualization: 'Educational Visualization',
  simulated_demonstration: 'Simulated Demonstration',
  working_local_demonstration: 'Working Local Demonstration',
  verified_production_integration: 'Verified Production Integration'
};

export interface IntegrityBadgeProps {
  readonly tier: IntegrityTier;
}

export function IntegrityBadge({ tier }: IntegrityBadgeProps) {
  const label = TIER_LABELS[tier];
  return (
    <span className="inline-flex items-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-sage-tint)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
      {label}
    </span>
  );
}
