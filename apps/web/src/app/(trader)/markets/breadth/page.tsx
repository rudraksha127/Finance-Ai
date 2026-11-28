'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { MarketsSubNav } from '@/components/markets/markets-sub-nav';
import { DonutChart, LineAreaChart } from '@/components/charts/market-charts';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

interface BreadthResponse {
  exchange: string;
  advances: number;
  declines: number;
  unchanged: number;
  total: number;
  advancePct: number;
  declinePct: number;
  ratios: {
    adRatio: number;
    upDownVolumeRatio: number;
    newHighsNewLows: number;
    above200DmaPct: number;
    above100DmaPct: number;
    above50DmaPct: number;
    highs52w: number;
    lows52w: number;
  };
  byIndex: Array<{ index: string; advances: number; declines: number; unchanged: number; adRatio: number }>;
  trendSeries: Array<{ time: string; advances: number; declines: number }>;
}

export default function MarketBreadthPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['markets', 'breadth'],
    queryFn: () => apiFetch<BreadthResponse>('/markets/breadth'),
  });

  return (
    <AppShell
      title="Market Breadth"
      subtitle="Understand overall market strength, participation, and trend breadth in one view."
      icon={<Activity className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <MarketsSubNav />

        {error ? (
          <ErrorState
            message={error instanceof Error ? error.message : 'Unable to fetch market breadth'}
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
            {/* Top 3 Breadth KPIs */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="xl:col-span-4 tk-card p-5 space-y-4">
                <h2 className="font-display text-sm font-bold text-white">Market Breadth ({data.exchange})</h2>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl border border-[#1AD079]/40 bg-[#0C2A1F] p-3">
                    <div className="font-mono text-2xl font-extrabold text-[#1AD079]">
                      {data.advances.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-emerald-200">Advances</div>
                  </div>
                  <div className="rounded-xl border border-[#F87171]/40 bg-[#2D1217] p-3">
                    <div className="font-mono text-2xl font-extrabold text-[#F87171]">
                      {data.declines.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-red-200">Declines</div>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-surface-input p-3">
                    <div className="font-mono text-2xl font-extrabold text-slate-200">
                      {data.unchanged}
                    </div>
                    <div className="text-[11px] text-slate-400">Unchanged</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-signal-trade">{data.advancePct}%</span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden flex">
                    <div className="bg-signal-trade" style={{ width: `${data.advancePct}%` }} />
                    <div className="bg-signal-notrade" style={{ width: `${data.declinePct}%` }} />
                  </div>
                  <span className="font-mono font-semibold text-signal-notrade">{data.declinePct}%</span>
                </div>
              </div>

              <div className="xl:col-span-4 tk-card p-5 space-y-2.5 text-xs">
                <h2 className="font-display text-sm font-bold text-white mb-2">Breadth Ratios</h2>
                {[
                  { label: 'Advance / Decline Ratio', val: data.ratios.adRatio.toFixed(2) },
                  { label: 'Up / Down Volume Ratio', val: data.ratios.upDownVolumeRatio.toFixed(2) },
                  { label: 'New Highs / New Lows', val: data.ratios.newHighsNewLows.toFixed(2) },
                  { label: 'Stocks Above 200 DMA', val: `${data.ratios.above200DmaPct}%` },
                  { label: 'Stocks Above 50 DMA', val: `${data.ratios.above50DmaPct}%` },
                ].map((r) => (
                  <div key={r.label} className="flex items-center justify-between border-b border-slate-800/60 pb-2 last:border-0">
                    <span className="text-slate-300">{r.label}</span>
                    <span className="rounded-md bg-[#0C2A1F] border border-[#1AD079]/30 px-2 py-0.5 font-mono font-bold text-[#1AD079]">
                      {r.val}
                    </span>
                  </div>
                ))}
              </div>

              <div className="xl:col-span-4 tk-card p-5 space-y-2.5 text-xs">
                <h2 className="font-display text-sm font-bold text-white mb-2">NSE Market Internals</h2>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Traded Stocks</span>
                  <span className="font-mono font-bold text-white">{data.total.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Advancing Stocks</span>
                  <span className="font-mono font-semibold text-signal-trade">
                    {data.advances.toLocaleString('en-IN')} ({data.advancePct}%)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Declining Stocks</span>
                  <span className="font-mono font-semibold text-signal-notrade">
                    {data.declines.toLocaleString('en-IN')} ({data.declinePct}%)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">52-Week Highs</span>
                  <span className="font-mono font-semibold text-signal-trade">{data.ratios.highs52w}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">52-Week Lows</span>
                  <span className="font-mono font-semibold text-signal-notrade">{data.ratios.lows52w}</span>
                </div>
              </div>
            </div>

            {/* Advance-Decline Trend + Donut Chart */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="xl:col-span-8 tk-card p-5">
                <h2 className="font-display text-sm font-bold text-white mb-3">Advance-Decline Trend (NSE)</h2>
                <LineAreaChart
                  labels={data.trendSeries.map((t) => t.time)}
                  series={[
                    { name: 'Advances', data: data.trendSeries.map((t) => t.advances), color: '#1AD079' },
                    { name: 'Declines', data: data.trendSeries.map((t) => t.declines), color: '#F87171' },
                  ]}
                  height={230}
                />
              </div>

              <div className="xl:col-span-4 tk-card p-5">
                <h2 className="font-display text-sm font-bold text-white mb-2">Breadth by Segment</h2>
                <DonutChart
                  centerTitle={data.total.toLocaleString('en-IN')}
                  centerSubtitle="Total"
                  slices={[
                    { name: 'Advances', value: data.advances, color: '#1AD079' },
                    { name: 'Declines', value: data.declines, color: '#F87171' },
                    { name: 'Unchanged', value: data.unchanged, color: '#64748B' },
                  ]}
                  height={220}
                />
              </div>
            </div>

            {/* Breadth by Index + Moving Averages + AI Breadth Insight */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="xl:col-span-5 tk-card p-5 overflow-x-auto">
                <h2 className="font-display text-sm font-bold text-white mb-3">Breadth by Index</h2>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-2">Index</th>
                      <th className="py-2">Advances</th>
                      <th className="py-2">Declines</th>
                      <th className="py-2">A/D Ratio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {data.byIndex.map((row) => (
                      <tr key={row.index}>
                        <td className="py-2 font-semibold text-white">{row.index}</td>
                        <td className="py-2 font-mono text-signal-trade">{row.advances}</td>
                        <td className="py-2 font-mono text-signal-notrade">{row.declines}</td>
                        <td className="py-2 font-mono text-gold-bright">{row.adRatio.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="xl:col-span-3 tk-card p-5 space-y-4">
                <h2 className="font-display text-sm font-bold text-white">% Above Key Moving Averages</h2>
                {[
                  { label: 'Above 50 DMA', pct: data.ratios.above50DmaPct },
                  { label: 'Above 100 DMA', pct: data.ratios.above100DmaPct },
                  { label: 'Above 200 DMA', pct: data.ratios.above200DmaPct },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-300">{bar.label}</span>
                      <span className="font-mono font-bold text-signal-trade">{bar.pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full rounded-full bg-signal-trade" style={{ width: `${bar.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="xl:col-span-4 tk-card-gold p-5 space-y-3">
                <h2 className="font-display text-sm font-bold text-gold-bright flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-gold" /> AI Market Breadth Insight
                </h2>
                <p className="text-xs leading-relaxed text-slate-200">
                  Market breadth is positive with {data.advancePct}% of stocks advancing and {data.ratios.above200DmaPct}% trading above their 200-DMA. Participation is broad-based across large and mid-cap indices.
                </p>
                <div className="space-y-1.5 text-xs pt-2">
                  <div className="flex justify-between"><span className="text-signal-trade font-semibold">Trend</span><span>Bullish (Broad Participation)</span></div>
                  <div className="flex justify-between"><span className="text-gold font-semibold">Strength</span><span>Moderate to Strong</span></div>
                  <div className="flex justify-between"><span className="text-sky-400 font-semibold">View</span><span>Favourable for selective TRADE setups</span></div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
