'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FlaskConical } from 'lucide-react';
import type { StrategyRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

export default function StrategyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['research', 'strategy', id],
    queryFn: () => apiFetch<StrategyRecord>(`/research/strategies/${id}`),
  });

  return (
    <AppShell
      title={data ? data.name : 'Strategy Details'}
      subtitle="Transparent entry, exit, and position-risk ruleset."
      icon={<FlaskConical className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <Link href="/research/strategies" className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-gold">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Strategy Library
        </Link>

        {error ? (
          <ErrorState message="Strategy not found" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 text-xs">
            <div className="tk-card p-5 space-y-2.5">
              <h2 className="font-display text-sm font-bold text-signal-trade">Entry Rules</h2>
              <ul className="space-y-2 text-slate-200 list-disc pl-4">
                {data.entryRules.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
            <div className="tk-card p-5 space-y-2.5">
              <h2 className="font-display text-sm font-bold text-gold">Exit Rules</h2>
              <ul className="space-y-2 text-slate-200 list-disc pl-4">
                {data.exitRules.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
            <div className="tk-card p-5 space-y-2.5">
              <h2 className="font-display text-sm font-bold text-signal-notrade">Risk Guardrails</h2>
              <ul className="space-y-2 text-slate-200 list-disc pl-4">
                {data.riskRules.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
