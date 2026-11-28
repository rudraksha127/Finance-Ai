import React from 'react';
import type { DecisionState, SetupDirection } from '@trader-king/contracts';
import { Clock, ShieldAlert, TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

const DECISION_STYLE: Record<
  DecisionState,
  {
    label: string;
    classes: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  TRADE: {
    label: 'TRADE',
    classes: 'bg-[#0C2A1F] text-[#1AD079] border border-[#1AD079]/40',
    Icon: TrendingUp,
  },
  WAIT: {
    label: 'WAIT',
    classes: 'bg-[#2A210D] text-[#F4B840] border border-[#F4B840]/45',
    Icon: Clock,
  },
  NO_TRADE: {
    label: 'NO TRADE',
    classes: 'bg-[#2D1217] text-[#F87171] border border-[#F87171]/45',
    Icon: ShieldAlert,
  },
};

export function SignalBadge({
  decision,
  direction,
  size = 'sm',
  className,
}: {
  decision: DecisionState;
  direction?: SetupDirection;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}) {
  const cfg = DECISION_STYLE[decision];
  const Icon = decision === 'TRADE' && direction === 'BEARISH' ? TrendingDown : cfg.Icon;
  const sizeCls =
    size === 'xs'
      ? 'px-2 py-0.5 text-[10px] gap-1'
      : size === 'md'
        ? 'px-3.5 py-1.5 text-xs gap-1.5'
        : 'px-2.5 py-1 text-[11px] gap-1.5';

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-semibold tracking-wide uppercase whitespace-nowrap',
        cfg.classes,
        sizeCls,
        className,
      )}
    >
      <Icon className={size === 'xs' ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
