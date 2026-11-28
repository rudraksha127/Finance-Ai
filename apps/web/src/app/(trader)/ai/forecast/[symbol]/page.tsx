'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Clock } from 'lucide-react';
import type { AiOpportunity } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

export default function ForecastScenariosPage({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = use(params);
  const cleanSymbol = decodeURIComponent(symbol).toUpperCase();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['ai', 'forecast', cleanSymbol],
    queryFn: () => apiFetch<{ opportunity: AiOpportunity }>(`/ai/analysis/${cleanSymbol}`),
  });

  return (
    <AppShell
      title={`${cleanSymbol} — Forecast & Scenarios`}
      subtitle="5, 10, 15, and 30-minute scenario bands with probability estimates and invalidation zones."
      icon={<Clock className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <Link href={`/ai/analysis/${cleanSymbol}`} className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-gold">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {cleanSymbol} Analysis
        </Link>

        {error ? (
          <ErrorState message="Unable to load scenario forecast" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.opportunity.horizons.map((h) => (
              <div key={h.horizon} className="tk-card-gold p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-bold text-gold-bright">
                    Next {h.horizon} Window
                  </span>
                  <span className="rounded-full bg-gold/15 px-3 py-1 font-mono text-xs font-bold text-gold">
                    {h.probabilityPct}% Confidence
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-surface-input p-3">
                    <span className="text-slate-400 block">Projected Zone</span>
                    <strong className="font-mono text-signal-trade">{h.targetZone}</strong>
                  </div>
                  <div className="rounded-xl bg-surface-input p-3">
                    <span className="text-slate-400 block">Invalidation Level</span>
                    <strong className="font-mono text-signal-notrade">{h.invalidationZone}</strong>
                  </div>
                </div>
                <p className="text-xs text-slate-300">{h.summary}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
