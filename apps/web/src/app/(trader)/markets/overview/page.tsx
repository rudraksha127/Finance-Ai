'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Globe, Newspaper, TrendingDown, TrendingUp } from 'lucide-react';
import type { MarketOverviewPayload } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { MarketsSubNav } from '@/components/markets/markets-sub-nav';
import { Sparkline } from '@/components/charts/market-charts';
import { ProvenanceBanner } from '@/components/feedback/provenance-banner';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatNumber, formatSignedChange, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function GlobalMarketOverviewPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['markets', 'overview'],
    queryFn: () => apiFetch<MarketOverviewPayload>('/markets/overview'),
  });

  return (
    <AppShell
      title="Global Market Overview"
      subtitle="Track Indian and global markets, sectors, commodities, forex and key events — all in one place."
      icon={<Globe className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <MarketsSubNav />

        {error ? (
          <ErrorState
            message={error instanceof Error ? error.message : 'Unable to fetch market overview'}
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
            <ProvenanceBanner provenance={data.meta.provenance} disclaimer={data.meta.disclaimer} />

            {/* 5 Indian Indices Row */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {data.indianIndices.slice(0, 5).map((idx) => {
                const pos = idx.change >= 0;
                return (
                  <div key={idx.symbol} className="tk-card flex items-center justify-between gap-2 p-3.5">
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-slate-300 truncate">{idx.name}</div>
                      <div className="font-mono text-lg font-bold text-white tabular-nums">
                        {formatNumber(idx.last, 'INR')}
                      </div>
                      <div
                        className={cn(
                          'font-mono text-[11px] font-semibold tabular-nums',
                          pos ? 'text-signal-trade' : 'text-signal-notrade',
                        )}
                      >
                        {pos ? '▲' : '▼'} {formatSignedChange(idx.change)} ({formatSignedPct(idx.changePct)})
                      </div>
                    </div>
                    <div className="w-16 shrink-0">
                      <Sparkline values={idx.sparkline} positive={pos} height={34} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Global Markets + Regional Map + Sector Performance */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="xl:col-span-4 tk-card p-5">
                <h2 className="font-display text-sm font-bold text-white mb-3">Global Markets</h2>
                <div className="space-y-2.5 text-xs">
                  {data.globalIndices.map((g) => {
                    const pos = g.change >= 0;
                    return (
                      <div key={g.symbol} className="flex items-center justify-between border-b border-slate-800/70 pb-2 last:border-0 last:pb-0">
                        <span className="font-semibold text-slate-200">{g.name}</span>
                        <div className="flex items-center gap-3 font-mono tabular-nums">
                          <span className="text-white font-semibold">{formatNumber(g.last, 'USD')}</span>
                          <span className={pos ? 'text-signal-trade' : 'text-signal-notrade'}>
                            {formatSignedPct(g.changePct)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="xl:col-span-4 tk-card p-5 flex flex-col justify-between">
                <h2 className="font-display text-sm font-bold text-white">Global Market Pulse</h2>
                <div className="my-3 grid grid-cols-2 gap-2.5">
                  {[
                    { region: 'United States', index: 'S&P 500', pct: '+0.52%', pos: true },
                    { region: 'India', index: 'NIFTY 50', pct: '+0.55%', pos: true },
                    { region: 'United Kingdom', index: 'FTSE 100', pct: '+0.24%', pos: true },
                    { region: 'Japan', index: 'NIKKEI 225', pct: '+0.57%', pos: true },
                    { region: 'Hong Kong', index: 'HANG SENG', pct: '-0.21%', pos: false },
                    { region: 'Volatility', index: 'INDIA VIX', pct: '-4.75%', pos: true },
                  ].map((tile) => (
                    <div
                      key={tile.region}
                      className={cn(
                        'rounded-xl border p-3',
                        tile.pos
                          ? 'border-emerald-500/30 bg-emerald-950/25'
                          : 'border-red-500/30 bg-red-950/25',
                      )}
                    >
                      <div className="text-[11px] text-slate-300">{tile.region}</div>
                      <div className="flex items-baseline justify-between mt-1">
                        <span className="text-xs font-bold text-white">{tile.index}</span>
                        <span
                          className={cn(
                            'font-mono text-xs font-bold',
                            tile.pos ? 'text-signal-trade' : 'text-signal-notrade',
                          )}
                        >
                          {tile.pct}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="xl:col-span-4 tk-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display text-sm font-bold text-white">Sector Performance (NSE)</h2>
                  <Link href="/markets/indices-sectors" className="text-xs text-gold hover:underline">
                    Heatmap →
                  </Link>
                </div>
                <div className="space-y-2 text-xs">
                  {data.sectors.slice(0, 8).map((sec) => {
                    const pos = sec.changePct >= 0;
                    const width = Math.min(100, Math.abs(sec.changePct) * 45);
                    return (
                      <div key={sec.sector} className="grid grid-cols-12 items-center gap-2">
                        <span className="col-span-4 text-slate-200 truncate">{sec.sector}</span>
                        <div className="col-span-6 h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={cn('h-full rounded-full', pos ? 'bg-signal-trade' : 'bg-signal-notrade')}
                            style={{ width: `${width}%` }}
                          />
                        </div>
                        <span
                          className={cn(
                            'col-span-2 text-right font-mono font-semibold',
                            pos ? 'text-signal-trade' : 'text-signal-notrade',
                          )}
                        >
                          {formatSignedPct(sec.changePct)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Gainers, Losers, Commodities, Forex, Crypto */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
              <div className="tk-card p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-signal-trade">
                    <TrendingUp className="h-4 w-4" /> Top Gainers
                  </span>
                  <Link href="/markets/movers" className="text-[11px] text-gold hover:underline">
                    View All →
                  </Link>
                </div>
                {data.topGainers.map((s) => (
                  <Link
                    key={s.symbol}
                    href={`/instruments/${s.symbol}`}
                    className="flex items-center justify-between text-xs hover:text-gold-bright"
                  >
                    <span className="font-semibold text-white">{s.symbol}</span>
                    <span className="font-mono text-signal-trade">{formatSignedPct(s.changePct)}</span>
                  </Link>
                ))}
              </div>

              <div className="tk-card p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-signal-notrade">
                    <TrendingDown className="h-4 w-4" /> Top Losers
                  </span>
                  <Link href="/markets/movers" className="text-[11px] text-gold hover:underline">
                    View All →
                  </Link>
                </div>
                {data.topLosers.map((s) => (
                  <Link
                    key={s.symbol}
                    href={`/instruments/${s.symbol}`}
                    className="flex items-center justify-between text-xs hover:text-gold-bright"
                  >
                    <span className="font-semibold text-white">{s.symbol}</span>
                    <span className="font-mono text-signal-notrade">{formatSignedPct(s.changePct)}</span>
                  </Link>
                ))}
              </div>

              <div className="tk-card p-4 space-y-2.5">
                <h3 className="text-xs font-bold text-gold-bright">Commodities</h3>
                {data.commodities.map((c) => (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 truncate">{c.name}</span>
                    <span className={cn('font-mono', c.changePct >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                      {formatCurrency(c.price, 'USD')} ({formatSignedPct(c.changePct)})
                    </span>
                  </div>
                ))}
              </div>

              <div className="tk-card p-4 space-y-2.5">
                <h3 className="text-xs font-bold text-gold-bright">Forex</h3>
                {data.forex.map((f) => (
                  <div key={f.pair} className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-medium">{f.pair}</span>
                    <span className={cn('font-mono', f.changePct >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                      {f.rate.toFixed(2)} ({formatSignedPct(f.changePct)})
                    </span>
                  </div>
                ))}
              </div>

              <div className="tk-card p-4 space-y-2.5">
                <h3 className="text-xs font-bold text-gold-bright">Crypto</h3>
                {data.crypto.map((c) => (
                  <div key={c.symbol} className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-medium">{c.symbol}</span>
                    <span className={cn('font-mono', c.changePct >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                      {formatSignedPct(c.changePct)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom: News + Economic Calendar Preview */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-5 tk-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-bold text-white flex items-center gap-2">
                    <Newspaper className="h-4 w-4 text-gold" /> Market News &amp; Updates
                  </h2>
                </div>
                {data.news.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-800/80 bg-surface-input/60 p-3">
                    <div className="text-xs font-semibold text-white">{item.title}</div>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                      <span>{item.source}</span>
                      <span>•</span>
                      <span>{item.timeAgo}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-7 tk-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-bold text-white">Upcoming Economic Calendar</h2>
                  <Link href="/markets/economic-calendar" className="text-xs font-semibold text-gold hover:underline inline-flex items-center gap-1">
                    View Full Calendar <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 text-slate-400">
                      <tr>
                        <th className="py-2">Time (IST)</th>
                        <th className="py-2">Event</th>
                        <th className="py-2">Impact</th>
                        <th className="py-2">Previous</th>
                        <th className="py-2">Forecast</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {data.upcomingEvents.slice(0, 4).map((ev) => (
                        <tr key={ev.id}>
                          <td className="py-2 font-mono text-slate-300">{ev.timeIst}</td>
                          <td className="py-2 font-medium text-white">{ev.event}</td>
                          <td className="py-2">
                            <span
                              className={cn(
                                'rounded-full px-2 py-0.5 text-[10px] font-bold',
                                ev.impact === 'High'
                                  ? 'bg-red-950/60 text-signal-notrade border border-red-500/40'
                                  : 'bg-amber-950/60 text-gold border border-gold/40',
                              )}
                            >
                              {ev.impact}
                            </span>
                          </td>
                          <td className="py-2 font-mono text-slate-300">{ev.previous || '—'}</td>
                          <td className="py-2 font-mono text-gold-bright">{ev.forecast || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
