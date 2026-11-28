'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Target } from 'lucide-react';
import type { AiOpportunity, ApiMeta } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { AiSubNav } from '@/components/ai/ai-sub-nav';
import { SignalBadge } from '@/components/feedback/signal-badge';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function TopOpportunitiesPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['ai', 'opportunities'],
    queryFn: () => apiFetch<{ items: AiOpportunity[]; meta: ApiMeta }>('/ai/opportunities'),
  });

  return (
    <AppShell
      title="Top Trading Opportunities"
      subtitle="Ranked MPFM setups with explicit entry zones, invalidation stops, and risk-reward ratios."
      icon={<Target className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <AiSubNav />

        {error ? (
          <ErrorState message="Unable to fetch top opportunities" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="tk-card p-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Symbol</th>
                  <th className="py-2">Setup</th>
                  <th className="py-2">Decision</th>
                  <th className="py-2 text-right">LTP</th>
                  <th className="py-2 text-right">Entry Zone</th>
                  <th className="py-2 text-right">Stop-Loss</th>
                  <th className="py-2 text-right">Target</th>
                  <th className="py-2 text-right">R:R</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.items.map((opp) => (
                  <tr key={opp.id} className="hover:bg-surface-hover/60">
                    <td className="py-3 font-bold text-white">{opp.symbol}</td>
                    <td className="py-3 text-slate-300">{opp.setupTitle}</td>
                    <td className="py-3">
                      <SignalBadge decision={opp.decision} direction={opp.direction} size="xs" />
                    </td>
                    <td className="py-3 text-right font-mono">
                      <span className="text-white">{formatCurrency(opp.lastPrice, 'INR')}</span>{' '}
                      <span className={cn(opp.changePct >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                        ({formatSignedPct(opp.changePct)})
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono text-slate-200">
                      ₹{opp.entryZone[0]}–{opp.entryZone[1]}
                    </td>
                    <td className="py-3 text-right font-mono text-signal-notrade">₹{opp.stopLoss}</td>
                    <td className="py-3 text-right font-mono text-signal-trade">₹{opp.targetPrice}</td>
                    <td className="py-3 text-right font-mono font-bold text-gold-bright">
                      1:{opp.riskRewardRatio}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/ai/opportunities/${opp.id}`}
                        className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-semibold text-gold-bright hover:bg-gold/20"
                      >
                        Inspect <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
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
