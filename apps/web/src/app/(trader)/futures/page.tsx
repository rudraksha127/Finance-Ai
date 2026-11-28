'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { ChartsSubNav } from '@/components/markets/charts-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency } from '@/lib/format';

interface FuturesContract {
  symbol: string;
  underlying: string;
  expiry: string;
  lotSize: number;
  ltp: number;
  spot: number;
  basis: number;
  oi: number;
  oiChangePct: number;
  rolloverPct: number;
}

export default function FuturesContractsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['futures'],
    queryFn: () => apiFetch<{ contracts: FuturesContract[] }>('/markets/futures'),
  });

  return (
    <AppShell
      title="Futures & Contract Details"
      subtitle="Futures basis, lot sizes, open interest buildup, and expiry rollover metrics."
      icon={<BarChart2 className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <ChartsSubNav />

        {error ? (
          <ErrorState message="Unable to load futures contracts" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="tk-card p-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Contract</th>
                  <th className="py-2">Expiry</th>
                  <th className="py-2 text-right">Lot Size</th>
                  <th className="py-2 text-right">Futures LTP</th>
                  <th className="py-2 text-right">Spot</th>
                  <th className="py-2 text-right">Basis</th>
                  <th className="py-2 text-right">OI</th>
                  <th className="py-2 text-right">OI Chg %</th>
                  <th className="py-2 text-right">Rollover %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.contracts.map((c) => (
                  <tr key={c.symbol}>
                    <td className="py-3 font-bold text-white">{c.symbol}</td>
                    <td className="py-3 font-mono text-slate-300">{c.expiry}</td>
                    <td className="py-3 text-right font-mono">{c.lotSize}</td>
                    <td className="py-3 text-right font-mono font-bold text-white">{formatCurrency(c.ltp, 'INR')}</td>
                    <td className="py-3 text-right font-mono text-slate-300">{formatCurrency(c.spot, 'INR')}</td>
                    <td className="py-3 text-right font-mono text-gold">+{c.basis.toFixed(2)}</td>
                    <td className="py-3 text-right font-mono text-slate-200">{c.oi.toLocaleString('en-IN')}</td>
                    <td className="py-3 text-right font-mono font-bold text-signal-trade">+{c.oiChangePct}%</td>
                    <td className="py-3 text-right font-mono text-sky-300">{c.rolloverPct}%</td>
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
