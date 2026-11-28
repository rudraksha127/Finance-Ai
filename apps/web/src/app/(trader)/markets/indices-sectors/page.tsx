'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Sparkles } from 'lucide-react';
import type { CandleBar, IndexQuote, SectorMetric } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { MarketsSubNav } from '@/components/markets/markets-sub-nav';
import { CandlestickChart, Sparkline } from '@/components/charts/market-charts';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatNumber, formatSignedChange, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

interface IndicesSectorsResponse {
  indianIndices: IndexQuote[];
  globalIndices: IndexQuote[];
  sectors: SectorMetric[];
  breadth: {
    advances: number;
    declines: number;
    unchanged: number;
    advancePct: number;
    declinePct: number;
  };
}

export default function IndicesSectorsPage() {
  const [selectedSector, setSelectedSector] = useState<string>('IT');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['markets', 'indices-sectors'],
    queryFn: () => apiFetch<IndicesSectorsResponse>('/markets/indices-sectors'),
  });

  const trendSymbol = selectedSector === 'Banking' ? 'BANKNIFTY' : selectedSector === 'IT' ? 'NIFTYIT' : 'NIFTY50';
  const candlesQuery = useQuery({
    queryKey: ['markets', 'candles', trendSymbol],
    queryFn: () => apiFetch<{ bars: CandleBar[] }>(`/markets/candles/${trendSymbol}`),
  });

  return (
    <AppShell
      title="Indices & Sector Overview"
      subtitle="Real-time performance, sector strength, and market breadth analysis."
      icon={<BarChart3 className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <MarketsSubNav />

        {error ? (
          <ErrorState
            message={error instanceof Error ? error.message : 'Unable to load indices and sectors'}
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
            {/* Top 5 Indices */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {data.indianIndices.slice(0, 5).map((idx) => {
                const pos = idx.change >= 0;
                return (
                  <div key={idx.symbol} className="tk-card flex items-center justify-between gap-2 p-3.5">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-300">{idx.name}</div>
                      <div className="font-mono text-lg font-bold text-white tabular-nums">
                        {formatNumber(idx.last, 'INR')}
                      </div>
                      <div className={cn('font-mono text-[11px] font-semibold', pos ? 'text-signal-trade' : 'text-signal-notrade')}>
                        {formatSignedChange(idx.change)} ({formatSignedPct(idx.changePct)})
                      </div>
                    </div>
                    <div className="w-16 shrink-0">
                      <Sparkline values={idx.sparkline} positive={pos} height={34} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Heatmap + Sector Bars + Sector Candlestick */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              {/* Sector Heatmap (NSE) */}
              <div className="xl:col-span-4 tk-card p-5">
                <h2 className="font-display text-sm font-bold text-white mb-3">
                  Sector Heatmap (NSE) — Click to Inspect
                </h2>
                <div className="grid grid-cols-3 gap-2">
                  {data.sectors.map((sec) => {
                    const pos = sec.changePct >= 0;
                    const active = selectedSector === sec.sector;
                    return (
                      <button
                        key={sec.sector}
                        type="button"
                        onClick={() => setSelectedSector(sec.sector)}
                        className={cn(
                          'rounded-xl border p-3 text-center transition-all',
                          pos
                            ? 'bg-emerald-900/45 border-emerald-500/40 hover:bg-emerald-900/70'
                            : 'bg-red-900/45 border-red-500/40 hover:bg-red-900/70',
                          active && 'ring-2 ring-gold',
                        )}
                      >
                        <div className="text-xs font-bold text-white truncate">{sec.sector}</div>
                        <div className={cn('font-mono text-xs font-bold mt-1', pos ? 'text-signal-trade' : 'text-signal-notrade')}>
                          {formatSignedPct(sec.changePct)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sector Performance Bars */}
              <div className="xl:col-span-4 tk-card p-5">
                <h2 className="font-display text-sm font-bold text-white mb-3">Sector Performance</h2>
                <div className="space-y-2 text-xs">
                  {data.sectors.map((sec) => {
                    const pos = sec.changePct >= 0;
                    const w = Math.min(100, Math.abs(sec.changePct) * 45);
                    return (
                      <div key={sec.sector} className="grid grid-cols-12 items-center gap-2">
                        <span className="col-span-4 text-slate-200 truncate">{sec.sector}</span>
                        <div className="col-span-6 h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={cn('h-full rounded-full', pos ? 'bg-signal-trade' : 'bg-signal-notrade')}
                            style={{ width: `${w}%` }}
                          />
                        </div>
                        <span className={cn('col-span-2 text-right font-mono font-semibold', pos ? 'text-signal-trade' : 'text-signal-notrade')}>
                          {formatSignedPct(sec.changePct)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sector Trend Candlestick */}
              <div className="xl:col-span-4 tk-card p-5">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h2 className="font-display text-sm font-bold text-white">
                      Sector Trend ({selectedSector})
                    </h2>
                    <p className="text-[11px] text-slate-400">Benchmark index proxy: {trendSymbol}</p>
                  </div>
                </div>
                {candlesQuery.data ? (
                  <CandlestickChart candles={candlesQuery.data.bars} height={240} />
                ) : (
                  <SkeletonCard className="h-60" />
                )}
              </div>
            </div>

            {/* Bottom Row: Key Indices + Breadth + AI Sector Insight */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="xl:col-span-5 tk-card p-5 overflow-x-auto">
                <h2 className="font-display text-sm font-bold text-white mb-3">Key Indices</h2>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-2">Index</th>
                      <th className="py-2">Last</th>
                      <th className="py-2">Change</th>
                      <th className="py-2">Change %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {data.indianIndices.map((idx) => (
                      <tr key={idx.symbol}>
                        <td className="py-2 font-semibold text-white">{idx.name}</td>
                        <td className="py-2 font-mono text-slate-200">{formatNumber(idx.last, 'INR')}</td>
                        <td className={cn('py-2 font-mono', idx.change >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                          {formatSignedChange(idx.change)}
                        </td>
                        <td className={cn('py-2 font-mono font-semibold', idx.changePct >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                          {formatSignedPct(idx.changePct)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="xl:col-span-3 tk-card p-5 space-y-4">
                <h2 className="font-display text-sm font-bold text-white">Market Breadth (NSE)</h2>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-[#1AD079]/35 bg-[#0C2A1F] p-2.5">
                    <div className="font-mono text-lg font-bold text-[#1AD079]">{data.breadth.advances}</div>
                    <div className="text-[10px] text-emerald-200">Advances</div>
                  </div>
                  <div className="rounded-xl border border-[#F87171]/35 bg-[#2D1217] p-2.5">
                    <div className="font-mono text-lg font-bold text-[#F87171]">{data.breadth.declines}</div>
                    <div className="text-[10px] text-red-200">Declines</div>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-surface-input p-2.5">
                    <div className="font-mono text-lg font-bold text-slate-200">{data.breadth.unchanged}</div>
                    <div className="text-[10px] text-slate-400">Unchanged</div>
                  </div>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  <li>▲ Banking and IT leading sector strength today.</li>
                  <li>▲ FMCG and Auto showing steady institutional buying.</li>
                  <li>▼ Metal, Realty and Media under short-term pressure.</li>
                </ul>
              </div>

              <div className="xl:col-span-4 tk-card-gold p-5 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-sm font-bold text-gold-bright flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-gold" /> AI Sector Insight
                    </h2>
                    <Link href="/ai/scanner" className="text-xs text-gold hover:underline">
                      Scanner →
                    </Link>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-200">
                    Banking (+1.36%) and IT (+1.92%) show strong institutional leadership while Metal and Realty lag. Focus long setups inside leading sectors and avoid counter-sector falling knives.
                  </p>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-3 py-1.5">
                    <span className="font-semibold text-signal-trade">Strong Sectors</span>
                    <span className="text-slate-200">Banking, IT, FMCG</span>
                  </div>
                  <div className="flex justify-between rounded-lg border border-red-500/30 bg-red-950/30 px-3 py-1.5">
                    <span className="font-semibold text-signal-notrade">Weak Sectors</span>
                    <span className="text-slate-200">Metal, Realty, Media</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
