'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { PieChart } from 'lucide-react';
import type { PortfolioOverviewPayload } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { PortfolioSubNav } from '@/components/portfolio/portfolio-sub-nav';
import { DonutChart } from '@/components/charts/market-charts';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency } from '@/lib/format';

const COLORS = ['#F4B840', '#1AD079', '#38BDF8', '#A78BFA'];

export default function PortfolioAllocationPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['portfolio'],
    queryFn: () => apiFetch<PortfolioOverviewPayload>('/portfolio'),
  });

  return (
    <AppShell
      title="Portfolio Allocation & Risk"
      subtitle="Sector concentration breakdown, cash buffer, and single-stock exposure limits."
      icon={<PieChart className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <PortfolioSubNav />

        {error ? (
          <ErrorState message="Unable to load allocation" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="tk-card p-5">
              <h2 className="font-display text-sm font-bold text-white mb-2">Capital Allocation by Instrument</h2>
              <DonutChart
                centerTitle={formatCurrency(data.totalValue, 'INR', { decimals: 0 })}
                centerSubtitle="Total Value"
                slices={data.holdings.map((h, i) => ({
                  name: h.symbol,
                  value: h.currentValue,
                  color: COLORS[i % COLORS.length]!,
                }))}
                height={250}
              />
            </div>
            <div className="tk-card p-5 space-y-3 text-xs">
              <h2 className="font-display text-sm font-bold text-white">Concentration Breakdown</h2>
              {data.holdings.map((h) => (
                <div key={h.symbol} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-white">{h.symbol} ({h.sector})</span>
                    <span className="font-mono text-gold">{h.allocationPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gold" style={{ width: `${h.allocationPct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
