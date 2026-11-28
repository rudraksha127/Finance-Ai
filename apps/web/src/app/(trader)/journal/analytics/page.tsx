'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3 } from 'lucide-react';
import type { PerformanceAnalyticsPayload } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { JournalSubNav } from '@/components/journal/journal-sub-nav';
import { LineAreaChart } from '@/components/charts/market-charts';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency } from '@/lib/format';

export default function PerformanceAnalyticsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['journal', 'analytics'],
    queryFn: () => apiFetch<PerformanceAnalyticsPayload>('/journal/analytics'),
  });

  return (
    <AppShell
      title="Performance Analytics"
      subtitle="Win rate, expectancy, profit factor, strategy breakdown, and cumulative P&L."
      icon={<BarChart3 className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <JournalSubNav />

        {error ? (
          <ErrorState message="Unable to load performance analytics" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-72" />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <div className="tk-card p-4"><span className="text-xs text-slate-400">Total Trades</span><div className="font-mono text-2xl font-bold text-white">{data.totalTrades}</div></div>
              <div className="tk-card p-4"><span className="text-xs text-slate-400">Win Rate</span><div className="font-mono text-2xl font-bold text-signal-trade">{data.winRatePct}%</div></div>
              <div className="tk-card p-4"><span className="text-xs text-slate-400">Expectancy</span><div className="font-mono text-2xl font-bold text-gold">{formatCurrency(data.expectancyInr, 'INR', { signed: true })}</div></div>
              <div className="tk-card p-4"><span className="text-xs text-slate-400">Profit Factor</span><div className="font-mono text-2xl font-bold text-white">{data.profitFactor}</div></div>
              <div className="tk-card p-4"><span className="text-xs text-slate-400">Max Drawdown</span><div className="font-mono text-2xl font-bold text-signal-notrade">{data.maxDrawdownPct}%</div></div>
            </div>

            <div className="tk-card p-5">
              <h2 className="font-display text-sm font-bold text-white mb-3">Cumulative P&amp;L Curve</h2>
              <LineAreaChart
                labels={data.cumulativePnl.map((p) => p.date)}
                series={[{ name: 'Cumulative P&L (INR)', data: data.cumulativePnl.map((p) => p.pnl), color: '#1AD079' }]}
                height={260}
              />
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
