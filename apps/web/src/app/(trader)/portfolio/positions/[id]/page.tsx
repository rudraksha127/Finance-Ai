'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Shield } from 'lucide-react';
import type { PositionRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { SignalBadge } from '@/components/feedback/signal-badge';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';

export default function PositionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['portfolio', 'position', id],
    queryFn: () => apiFetch<PositionRecord>(`/portfolio/positions/${id}`),
  });

  return (
    <AppShell
      title={data ? `${data.symbol} — Position & AI Monitor` : 'Position Detail'}
      subtitle="Live AI thesis health check, invalidation levels, and manual exit reminders."
      icon={<Shield className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <Link href="/portfolio/positions" className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-gold">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Positions
        </Link>

        {error ? (
          <ErrorState message="Position not found" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="tk-card-gold p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-2xl font-extrabold text-white">{data.symbol}</h2>
                  <SignalBadge decision={data.aiMonitorStatus} size="md" />
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{data.name} · {data.quantity} shares ({data.side})</p>
              </div>
              <div className="text-right">
                <div className="font-mono text-2xl font-extrabold text-signal-trade">
                  {formatCurrency(data.unrealizedPnl, 'INR', { signed: true })} ({formatSignedPct(data.unrealizedPnlPct)})
                </div>
                <div className="text-xs text-slate-400">Unrealized P&amp;L</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
              <div className="rounded-xl bg-surface-input p-3"><span className="text-slate-400 block">Avg Entry</span><strong className="font-mono text-white">₹{data.avgEntryPrice}</strong></div>
              <div className="rounded-xl bg-surface-input p-3"><span className="text-slate-400 block">Current LTP</span><strong className="font-mono text-white">₹{data.currentPrice}</strong></div>
              <div className="rounded-xl bg-surface-input p-3"><span className="text-slate-400 block">Suggested Stop</span><strong className="font-mono text-signal-notrade">₹{data.stopLoss}</strong></div>
              <div className="rounded-xl bg-surface-input p-3"><span className="text-slate-400 block">Target Zone</span><strong className="font-mono text-signal-trade">₹{data.targetPrice}</strong></div>
            </div>

            <div className="rounded-xl border border-gold/30 bg-gold/10 p-4 text-xs text-slate-200">
              <strong className="text-gold-bright">AI Monitor Commentary:</strong> {data.aiMonitorNote}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
