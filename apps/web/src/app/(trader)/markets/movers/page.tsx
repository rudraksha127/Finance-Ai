'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Flame, Sparkles, TrendingDown, TrendingUp, Zap } from 'lucide-react';
import type { InstrumentSummary } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { MarketsSubNav } from '@/components/markets/markets-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatIndianVolume, formatSignedChange, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

interface MoversResponse {
  summary: {
    gainersCount: number;
    losersCount: number;
    mostActiveSymbol: string;
    mostActiveVolumeCr: string;
    volumeSpikesCount: number;
    topOiChangeCount: number;
  };
  gainers: InstrumentSummary[];
  losers: InstrumentSummary[];
  mostActive: InstrumentSummary[];
  volumeSpikes: Array<InstrumentSummary & { spikeMultiplier: number }>;
  topOpenInterest: InstrumentSummary[];
}

export default function MarketMoversPage() {
  const [exchange, setExchange] = useState<'ALL' | 'NSE' | 'GLOBAL'>('NSE');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['markets', 'movers', exchange],
    queryFn: () => apiFetch<MoversResponse>(`/markets/movers?exchange=${exchange}`),
  });

  return (
    <AppShell
      title="Market Movers"
      subtitle="Top gainers, losers, most active, and high momentum stocks in real time."
      icon={<Flame className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <MarketsSubNav />

        {/* Filter Bar */}
        <div className="tk-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-slate-400">
              Market:
              <select
                value={exchange}
                onChange={(e) => setExchange(e.target.value as 'ALL' | 'NSE' | 'GLOBAL')}
                className="rounded-lg border border-slate-700 bg-surface-input px-2.5 py-1 text-white"
              >
                <option value="NSE">NSE</option>
                <option value="GLOBAL">Global</option>
                <option value="ALL">All Markets</option>
              </select>
            </label>
          </div>
          <span className="text-slate-400">Last updated: 03:30 PM (IST)</span>
        </div>

        {error ? (
          <ErrorState
            message={error instanceof Error ? error.message : 'Unable to load market movers'}
            onRetry={() => void refetch()}
          />
        ) : isLoading || !data ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <>
            {/* 5 Summary KPI Tiles */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <div className="tk-card p-4">
                <div className="text-xs text-slate-400">Top Gainers</div>
                <div className="mt-1 font-mono text-2xl font-bold text-white">{data.summary.gainersCount}</div>
                <div className="text-[11px] text-signal-trade">(+3% or more)</div>
              </div>
              <div className="tk-card p-4">
                <div className="text-xs text-slate-400">Top Losers</div>
                <div className="mt-1 font-mono text-2xl font-bold text-white">{data.summary.losersCount}</div>
                <div className="text-[11px] text-signal-notrade">(−3% or more)</div>
              </div>
              <div className="tk-card p-4">
                <div className="text-xs text-slate-400">Most Active</div>
                <div className="mt-1 font-display text-xl font-bold text-white">{data.summary.mostActiveSymbol}</div>
                <div className="text-[11px] text-sky-400">Vol: {data.summary.mostActiveVolumeCr} Cr</div>
              </div>
              <div className="tk-card p-4">
                <div className="text-xs text-slate-400">Volume Spikes</div>
                <div className="mt-1 font-mono text-2xl font-bold text-white">{data.summary.volumeSpikesCount}</div>
                <div className="text-[11px] text-purple-300">(≥ 3x avg volume)</div>
              </div>
              <div className="tk-card p-4">
                <div className="text-xs text-slate-400">Top OI Change</div>
                <div className="mt-1 font-mono text-2xl font-bold text-white">{data.summary.topOiChangeCount}</div>
                <div className="text-[11px] text-gold">(≥ 10% change)</div>
              </div>
            </div>

            {/* 3-Col Movers Tables */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              {/* Top Gainers */}
              <div className="tk-card p-5 space-y-3">
                <h2 className="font-display text-sm font-bold text-signal-trade flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4" /> Top Gainers ({exchange})
                </h2>
                <table className="w-full text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-1.5 text-left">Stock</th>
                      <th className="py-1.5 text-right">LTP</th>
                      <th className="py-1.5 text-right">Change %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {data.gainers.map((s) => (
                      <tr key={s.symbol}>
                        <td className="py-2">
                          <Link href={`/instruments/${s.symbol}`} className="font-bold text-white hover:text-gold">
                            {s.symbol}
                          </Link>
                        </td>
                        <td className="py-2 text-right font-mono text-slate-200">{formatCurrency(s.lastPrice, s.currency)}</td>
                        <td className="py-2 text-right font-mono font-bold text-signal-trade">
                          {formatSignedChange(s.change)} ({formatSignedPct(s.changePct)})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Top Losers */}
              <div className="tk-card p-5 space-y-3">
                <h2 className="font-display text-sm font-bold text-signal-notrade flex items-center gap-1.5">
                  <TrendingDown className="h-4 w-4" /> Top Losers ({exchange})
                </h2>
                <table className="w-full text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-1.5 text-left">Stock</th>
                      <th className="py-1.5 text-right">LTP</th>
                      <th className="py-1.5 text-right">Change %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {data.losers.map((s) => (
                      <tr key={s.symbol}>
                        <td className="py-2">
                          <Link href={`/instruments/${s.symbol}`} className="font-bold text-white hover:text-gold">
                            {s.symbol}
                          </Link>
                        </td>
                        <td className="py-2 text-right font-mono text-slate-200">{formatCurrency(s.lastPrice, s.currency)}</td>
                        <td className={cn('py-2 text-right font-mono font-bold', s.changePct < 0 ? 'text-signal-notrade' : 'text-slate-300')}>
                          {formatSignedPct(s.changePct)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Most Active */}
              <div className="tk-card p-5 space-y-3">
                <h2 className="font-display text-sm font-bold text-gold-bright">Most Active by Volume</h2>
                <table className="w-full text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-1.5 text-left">Stock</th>
                      <th className="py-1.5 text-right">LTP</th>
                      <th className="py-1.5 text-right">Volume</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {data.mostActive.map((s) => (
                      <tr key={s.symbol}>
                        <td className="py-2">
                          <Link href={`/instruments/${s.symbol}`} className="font-bold text-white hover:text-gold">
                            {s.symbol}
                          </Link>
                        </td>
                        <td className="py-2 text-right font-mono text-slate-200">{formatCurrency(s.lastPrice, s.currency)}</td>
                        <td className="py-2 text-right font-mono text-signal-trade">{formatIndianVolume(s.volume)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bottom 3-Col: Volume Spikes + Top OI + AI Insight */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <div className="tk-card p-5 space-y-3">
                <h2 className="font-display text-sm font-bold text-purple-300 flex items-center gap-1.5">
                  <Zap className="h-4 w-4" /> Top Volume Spikes
                </h2>
                <div className="space-y-2 text-xs">
                  {data.volumeSpikes.map((s) => (
                    <Link
                      key={s.symbol}
                      href={`/ai/analysis/${s.symbol}`}
                      className="flex items-center justify-between border-b border-slate-800/60 pb-2 last:border-0 hover:text-gold-bright"
                    >
                      <span className="font-bold text-white">{s.symbol}</span>
                      <span className="font-mono text-slate-300">{formatIndianVolume(s.volume)}</span>
                      <span className="rounded bg-purple-950/60 border border-purple-400/35 px-2 py-0.5 font-mono font-bold text-purple-300">
                        {s.spikeMultiplier}x
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="tk-card p-5 space-y-3">
                <h2 className="font-display text-sm font-bold text-gold-bright">Top Open Interest (F&amp;O)</h2>
                <div className="space-y-2 text-xs">
                  {data.topOpenInterest.map((s) => (
                    <Link
                      key={s.symbol}
                      href={`/options-chain?symbol=${s.symbol}`}
                      className="flex items-center justify-between border-b border-slate-800/60 pb-2 last:border-0 hover:text-gold-bright"
                    >
                      <span className="font-bold text-white">{s.symbol}</span>
                      <span className="font-mono text-slate-300">{(s.oiLots ?? 0).toLocaleString('en-IN')} lots</span>
                      <span className="font-mono font-bold text-signal-trade">+{s.oiChangePct ?? 0}%</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="tk-card-gold p-5 space-y-3">
                <h2 className="font-display text-sm font-bold text-gold-bright flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-gold" /> AI Market Movers Insight
                </h2>
                <p className="text-xs leading-relaxed text-slate-200">
                  Buying momentum is concentrated in Energy, PSU, and Banking leaders, while Metals and selective private financials show distribution pressure.
                </p>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between"><span className="text-signal-trade font-semibold">Strong Momentum</span><span>ADANIENT, TATAPOWER, RELIANCE</span></div>
                  <div className="flex justify-between"><span className="text-signal-notrade font-semibold">Weak Momentum</span><span>HINDALCO, INDUSINDBK</span></div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
