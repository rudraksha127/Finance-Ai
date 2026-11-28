'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Layers } from 'lucide-react';
import type { HoldingRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { PortfolioSubNav } from '@/components/portfolio/portfolio-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function HoldingsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['portfolio', 'holdings'],
    queryFn: () => apiFetch<HoldingRecord[]>('/portfolio/holdings'),
  });

  return (
    <AppShell
      title="Holdings & Investments"
      subtitle="Long-term delivery equity holdings synced in read-only mode."
      icon={<Layers className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <PortfolioSubNav />

        {error ? (
          <ErrorState message="Unable to fetch holdings" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="tk-card p-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Instrument</th>
                  <th className="py-2">Sector</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Avg Cost</th>
                  <th className="py-2 text-right">LTP</th>
                  <th className="py-2 text-right">Current Value</th>
                  <th className="py-2 text-right">Net P&amp;L</th>
                  <th className="py-2 text-right">Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.map((h) => (
                  <tr key={h.symbol}>
                    <td className="py-3 font-bold text-white">{h.symbol}</td>
                    <td className="py-3 text-slate-300">{h.sector}</td>
                    <td className="py-3 text-right font-mono">{h.quantity}</td>
                    <td className="py-3 text-right font-mono">₹{h.avgCost}</td>
                    <td className="py-3 text-right font-mono text-white">₹{h.ltp}</td>
                    <td className="py-3 text-right font-mono font-semibold text-white">
                      {formatCurrency(h.currentValue, 'INR', { decimals: 0 })}
                    </td>
                    <td className={cn('py-3 text-right font-mono font-bold', h.pnl >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                      {formatCurrency(h.pnl, 'INR', { decimals: 0, signed: true })} ({formatSignedPct(h.pnlPct)})
                    </td>
                    <td className="py-3 text-right font-mono text-gold">{h.allocationPct}%</td>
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
