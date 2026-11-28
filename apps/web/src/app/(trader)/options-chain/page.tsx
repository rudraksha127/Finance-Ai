'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Table2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { ChartsSubNav } from '@/components/markets/charts-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

interface OptionGreeks {
  delta: number;
  gamma: number;
  thetaPerDay: number;
  vega: number;
}

interface OptionStrike {
  strike: number;
  isAtm: boolean;
  callOi: number;
  callChgOi: number;
  callIv: number;
  callLtp: number;
  callGreeks?: OptionGreeks;
  putLtp: number;
  putIv: number;
  putGreeks?: OptionGreeks;
  putChgOi: number;
  putOi: number;
}

interface OptionsChainPayload {
  symbol: string;
  spotPrice: number;
  atmStrike: number;
  expiry: string;
  pcr: number;
  maxPain: number;
  strikes: OptionStrike[];
}

export default function OptionsChainPage() {
  const [symbol, setSymbol] = useState('NIFTY50');
  const [showGreeks, setShowGreeks] = useState(true);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['options-chain', symbol],
    queryFn: () => apiFetch<OptionsChainPayload>(`/markets/options-chain/${symbol}`),
  });

  return (
    <AppShell
      title="Options Chain & Black-Scholes Greeks"
      subtitle="Call/Put Open Interest, Implied Volatility, PCR, Max Pain, and live calculated Greeks."
      icon={<Table2 className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <ChartsSubNav />

        <div className="tk-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
          <div className="flex items-center gap-3">
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="rounded-lg border border-gold/40 bg-surface-input px-3 py-1.5 font-bold text-white"
            >
              <option value="NIFTY50">NIFTY 50</option>
              <option value="BANKNIFTY">BANKNIFTY</option>
              <option value="RELIANCE">RELIANCE</option>
            </select>
            <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showGreeks}
                onChange={(e) => setShowGreeks(e.target.checked)}
                className="accent-amber-400"
              />
              <span>Show Black-Scholes Greeks (Δ / Θ / ν)</span>
            </label>
          </div>
          {data && (
            <div className="flex flex-wrap gap-4 font-mono">
              <span>Spot: <strong className="text-white">{data.spotPrice}</strong></span>
              <span>Expiry: <strong className="text-gold">{data.expiry}</strong></span>
              <span>PCR: <strong className="text-signal-trade">{data.pcr}</strong></span>
              <span>Max Pain: <strong className="text-white">{data.maxPain}</strong></span>
            </div>
          )}
        </div>

        {error ? (
          <ErrorState message="Unable to load options chain" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-72" />
        ) : (
          <div className="tk-card p-5 overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Call OI</th>
                  <th className="py-2">Call IV</th>
                  {showGreeks && <th className="py-2">Call Δ / Θ</th>}
                  <th className="py-2">Call LTP</th>
                  <th className="py-2 text-center text-gold">Strike</th>
                  <th className="py-2">Put LTP</th>
                  {showGreeks && <th className="py-2">Put Δ / ν</th>}
                  <th className="py-2">Put IV</th>
                  <th className="py-2">Put OI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {data.strikes.map((row) => (
                  <tr key={row.strike} className={cn(row.isAtm && 'bg-gold/15')}>
                    <td className="py-2 text-slate-300">{(row.callOi / 1e5).toFixed(2)} L</td>
                    <td className="py-2 text-slate-400">{row.callIv}%</td>
                    {showGreeks && (
                      <td className="py-2 text-slate-300">
                        {row.callGreeks ? `${row.callGreeks.delta} / ${row.callGreeks.thetaPerDay}` : '—'}
                      </td>
                    )}
                    <td className="py-2 font-bold text-signal-trade">₹{row.callLtp}</td>
                    <td className="py-2 text-center font-extrabold text-gold-bright">{row.strike}</td>
                    <td className="py-2 font-bold text-signal-notrade">₹{row.putLtp}</td>
                    {showGreeks && (
                      <td className="py-2 text-slate-300">
                        {row.putGreeks ? `${row.putGreeks.delta} / ${row.putGreeks.vega}` : '—'}
                      </td>
                    )}
                    <td className="py-2 text-slate-400">{row.putIv}%</td>
                    <td className="py-2 text-slate-300">{(row.putOi / 1e5).toFixed(2)} L</td>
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
