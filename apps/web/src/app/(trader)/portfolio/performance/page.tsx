'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp } from 'lucide-react';
import type { PortfolioOverviewPayload } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { PortfolioSubNav } from '@/components/portfolio/portfolio-sub-nav';
import { LineAreaChart } from '@/components/charts/market-charts';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';

export default function PortfolioPerformancePage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['portfolio'],
    queryFn: () => apiFetch<PortfolioOverviewPayload>('/portfolio'),
  });

  return (
    <AppShell
      title="Portfolio Performance"
      subtitle="Historical equity curve and cumulative return tracking."
      icon={<TrendingUp className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <PortfolioSubNav />

        {error ? (
          <ErrorState message="Unable to load performance" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-72" />
        ) : (
          <div className="tk-card p-6 space-y-4">
            <div className="flex flex-wrap gap-6 text-xs">
              <div><span className="text-slate-400 block">Invested Capital</span><strong className="font-mono text-lg text-white">{formatCurrency(data.investedAmount, 'INR', { decimals: 0 })}</strong></div>
              <div><span className="text-slate-400 block">Net Return</span><strong className="font-mono text-lg text-signal-trade">{formatCurrency(data.overallPnl, 'INR', { decimals: 0, signed: true })} ({formatSignedPct(data.overallPnlPct)})</strong></div>
            </div>
            <LineAreaChart
              labels={data.equityCurve.map((p) => p.date)}
              series={[{ name: 'Equity Value', data: data.equityCurve.map((p) => p.value), color: '#F4B840' }]}
              height={320}
            />
          </div>
        )}
      </div>
    </AppShell>
  );
}
