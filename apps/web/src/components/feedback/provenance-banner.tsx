'use client';

import React from 'react';
import type { DataProvenance } from '@trader-king/contracts';
import { Activity, Cpu, Info, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ProvenanceBanner({
  provenance = 'DEMO',
  disclaimer,
  compact = false,
  className,
}: {
  provenance?: DataProvenance;
  disclaimer?: string;
  compact?: boolean;
  className?: string;
}) {
  const isMl = provenance === 'ML_ENGINE';

  if (compact) {
    return (
      <div
        className={cn(
          'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium',
          isMl
            ? 'border-emerald-500/35 bg-emerald-950/40 text-emerald-300'
            : 'border-amber-500/35 bg-amber-950/35 text-amber-200',
          className,
        )}
      >
        {isMl ? <Cpu className="h-3.5 w-3.5" /> : <Activity className="h-3.5 w-3.5" />}
        <span>{isMl ? 'Finance-Ai ML Engine' : 'Simulated / Delayed Demo Feed'}</span>
        <span className="text-slate-500">•</span>
        <span className="inline-flex items-center gap-1 text-slate-300">
          <Lock className="h-3 w-3 text-gold" /> Manual Execution Only
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs',
        isMl
          ? 'border-emerald-500/30 bg-emerald-950/25 text-emerald-200'
          : 'border-amber-500/30 bg-[#18150E]/90 text-amber-100',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <Info className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
        <span className="font-semibold text-gold-bright">
          {isMl ? 'MPFM Engine Connected' : 'Demo / Delayed Intelligence Feed'}
        </span>
        <span className="text-slate-300">
          {disclaimer ||
            'AI suggestions are decision-support only. Human confirmation is required on your external broker terminal.'}
        </span>
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-[11px] font-medium text-gold-bright">
        <Lock className="h-3 w-3" aria-hidden="true" />
        Zero Autonomous Execution
      </span>
    </div>
  );
}
