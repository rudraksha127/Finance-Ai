'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { GitCompare } from 'lucide-react';
import type { StrategyRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { ResearchSubNav } from '@/components/research/research-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

export default function StrategyComparisonPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['research', 'strategies'],
    queryFn: () => apiFetch<StrategyRecord[]>('/research/strategies'),
  });

  return (
    <AppShell
      title="Strategy Comparison"
      subtitle="Side-by-side comparison of win rate, profit factor, Sharpe ratio, and drawdown."
      icon={<GitCompare className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <ResearchSubNav />

        {error ? (
          <ErrorState message="Unable to compare strategies" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="tk-card p-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Strategy</th>
                  <th className="py-2">Category</th>
                  <th className="py-2">Timeframe</th>
                  <th className="py-2 text-right">Win Rate</th>
                  <th className="py-2 text-right">Profit Factor</th>
                  <th className="py-2 text-right">Sharpe</th>
                  <th className="py-2 text-right">Max Drawdown</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 font-bold text-white">{s.name}</td>
                    <td className="py-3 text-slate-300">{s.category}</td>
                    <td className="py-3 font-mono text-slate-300">{s.timeframe}</td>
                    <td className="py-3 text-right font-mono font-bold text-signal-trade">{s.winRatePct}%</td>
                    <td className="py-3 text-right font-mono text-white">{s.profitFactor}</td>
                    <td className="py-3 text-right font-mono text-gold">{s.sharpeRatio}</td>
                    <td className="py-3 text-right font-mono text-signal-notrade">{s.maxDrawdownPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
