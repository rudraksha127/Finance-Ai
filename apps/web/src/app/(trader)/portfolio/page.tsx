'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Briefcase, Lock } from 'lucide-react';
import type { PortfolioOverviewPayload } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { PortfolioSubNav } from '@/components/portfolio/portfolio-sub-nav';
import { LineAreaChart } from '@/components/charts/market-charts';
import { SignalBadge } from '@/components/feedback/signal-badge';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function PortfolioOverviewPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['portfolio'],
    queryFn: () => apiFetch<PortfolioOverviewPayload>('/portfolio'),
  });

  return (
    <AppShell
      title="Portfolio Overview"
      subtitle="Aggregated positions, holdings, equity progression, and read-only broker sync."
      icon={<Briefcase className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <PortfolioSubNav />

        {error ? (
          <ErrorState message="Unable to load portfolio overview" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-72" />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="tk-card-gold p-4">
                <div className="text-xs text-slate-400">Total Value</div>
                <div className="mt-1 font-mono text-2xl font-extrabold text-white">
                  {formatCurrency(data.totalValue, 'INR', { decimals: 0 })}
                </div>
              </div>
              <div className="tk-card p-4">
                <div className="text-xs text-slate-400">Day P&amp;L</div>
                <div className={cn('mt-1 font-mono text-2xl font-extrabold', data.dayPnl >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                  {formatCurrency(data.dayPnl, 'INR', { decimals: 0, signed: true })} ({formatSignedPct(data.dayPnlPct)})
                </div>
              </div>
              <div className="tk-card p-4">
                <div className="text-xs text-slate-400">Overall P&amp;L</div>
                <div className="mt-1 font-mono text-2xl font-extrabold text-signal-trade">
                  {formatCurrency(data.overallPnl, 'INR', { decimals: 0, signed: true })} ({formatSignedPct(data.overallPnlPct)})
                </div>
              </div>
              <div className="tk-card p-4">
                <div className="text-xs text-slate-400">Cash Available</div>
                <div className="mt-1 font-mono text-2xl font-extrabold text-gold">
                  {formatCurrency(data.cashAvailable, 'INR', { decimals: 0 })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="xl:col-span-7 tk-card p-5">
                <h2 className="font-display text-sm font-bold text-white mb-3">Equity Curve</h2>
                <LineAreaChart
                  labels={data.equityCurve.map((p) => p.date)}
                  series={[{ name: 'Portfolio Value', data: data.equityCurve.map((p) => p.value), color: '#1AD079' }]}
                  height={240}
                />
              </div>

              <div className="xl:col-span-5 tk-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-bold text-white">AI Position Monitor</h2>
                  <Link href="/portfolio/positions" className="text-xs text-gold hover:underline">
                    All Positions →
                  </Link>
                </div>
                <div className="space-y-2.5 text-xs">
                  {data.positions.map((pos) => (
                    <Link
                      key={pos.id}
                      href={`/portfolio/positions/${pos.id}`}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-surface-input p-3 hover:border-gold/40"
                    >
                      <div>
                        <div className="font-bold text-white">{pos.symbol} ({pos.quantity} qty)</div>
                        <div className="text-slate-400">Entry ₹{pos.avgEntryPrice} → LTP ₹{pos.currentPrice}</div>
                      </div>
                      <div className="text-right space-y-1">
                        <SignalBadge decision={pos.aiMonitorStatus} size="xs" />
                        <div className={cn('font-mono font-bold', pos.unrealizedPnl >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                          {formatCurrency(pos.unrealizedPnl, 'INR', { signed: true })}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-1">
                  <Lock className="h-3.5 w-3.5 text-gold" /> Read-Only Broker Sync. Manage exits directly at your broker.
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
