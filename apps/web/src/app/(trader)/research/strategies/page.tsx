'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, FlaskConical } from 'lucide-react';
import type { StrategyRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { ResearchSubNav } from '@/components/research/research-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

export default function StrategyLibraryPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['research', 'strategies'],
    queryFn: () => apiFetch<StrategyRecord[]>('/research/strategies'),
  });

  return (
    <AppShell
      title="Strategy Library"
      subtitle="MPFM systematic strategies with documented entry, exit, and risk rules."
      icon={<FlaskConical className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <ResearchSubNav />

        {error ? (
          <ErrorState message="Unable to fetch strategies" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {data.map((strat) => (
              <div key={strat.id} className="tk-card-gold p-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-white">{strat.name}</h2>
                    <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-[10px] font-bold text-gold-bright">
                      {strat.category} · {strat.timeframe}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-300">{strat.description}</p>
                </div>

                <div className="grid grid-cols-4 gap-2 rounded-xl bg-surface-input p-3 text-xs">
                  <div><span className="text-slate-400 block">Win Rate</span><strong className="font-mono text-signal-trade">{strat.winRatePct}%</strong></div>
                  <div><span className="text-slate-400 block">Profit Factor</span><strong className="font-mono text-white">{strat.profitFactor}</strong></div>
                  <div><span className="text-slate-400 block">Sharpe</span><strong className="font-mono text-gold">{strat.sharpeRatio}</strong></div>
                  <div><span className="text-slate-400 block">Max DD</span><strong className="font-mono text-signal-notrade">{strat.maxDrawdownPct}%</strong></div>
                </div>

                <div className="flex items-center justify-between">
                  <Link href={`/research/strategies/${strat.id}`} className="text-xs font-semibold text-gold hover:underline">
                    View Rules &amp; Logic →
                  </Link>
                  <Link
                    href={`/research/backtests/new?strategyId=${strat.id}`}
                    className="tk-gold-cta inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold"
                  >
                    Run Backtest <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
