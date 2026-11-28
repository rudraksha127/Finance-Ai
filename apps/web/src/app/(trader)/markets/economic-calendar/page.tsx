'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Sparkles } from 'lucide-react';
import type { EconomicEventItem } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { MarketsSubNav } from '@/components/markets/markets-sub-nav';
import { EChartsBox } from '@/components/charts/echarts-box';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

export default function EconomicCalendarPage() {
  const [country, setCountry] = useState('ALL');
  const [impact, setImpact] = useState('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['markets', 'economic-calendar', country, impact],
    queryFn: () =>
      apiFetch<{ events: EconomicEventItem[] }>(
        `/markets/economic-calendar?country=${country}&impact=${impact}`,
      ),
  });

  const events = data?.events ?? [];
  const selected = useMemo(
    () => events.find((e) => e.id === selectedId) ?? events[0] ?? null,
    [events, selectedId],
  );

  return (
    <AppShell
      title="Economic Calendar"
      subtitle="Track key economic events, data releases, and their historical market impact."
      icon={<Calendar className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <MarketsSubNav />

        {/* Filters */}
        <div className="tk-card flex flex-wrap items-center gap-4 px-4 py-3 text-xs">
          <label className="flex items-center gap-2 text-slate-400">
            Country:
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="rounded-lg border border-slate-700 bg-surface-input px-2.5 py-1 text-white"
            >
              <option value="ALL">All Countries</option>
              <option value="US">United States</option>
              <option value="IN">India</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-slate-400">
            Impact:
            <select
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              className="rounded-lg border border-slate-700 bg-surface-input px-2.5 py-1 text-white"
            >
              <option value="ALL">All Impact Levels</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </label>
          <span className="ml-auto text-slate-400">Timezone: IST (UTC+5:30)</span>
        </div>

        {error ? (
          <ErrorState
            message={error instanceof Error ? error.message : 'Unable to fetch economic calendar'}
            onRetry={() => void refetch()}
          />
        ) : isLoading ? (
          <SkeletonCard className="h-72" />
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Left Table */}
            <div className="xl:col-span-8 space-y-4">
              <div className="tk-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display text-sm font-bold text-white">Key Macro Events</h2>
                  <span className="text-xs text-slate-400">Click any row to inspect impact</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 text-slate-400">
                      <tr>
                        <th className="py-2">Time (IST)</th>
                        <th className="py-2">Country</th>
                        <th className="py-2">Event</th>
                        <th className="py-2">Impact</th>
                        <th className="py-2">Actual</th>
                        <th className="py-2">Forecast</th>
                        <th className="py-2">Previous</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {events.map((ev) => {
                        const isSel = selected?.id === ev.id;
                        return (
                          <tr
                            key={ev.id}
                            onClick={() => setSelectedId(ev.id)}
                            className={cn(
                              'cursor-pointer transition-colors hover:bg-surface-hover',
                              isSel && 'bg-gold/10',
                            )}
                          >
                            <td className="py-2.5 font-mono text-slate-300">{ev.timeIst}</td>
                            <td className="py-2.5 font-semibold text-white">{ev.country}</td>
                            <td className="py-2.5 font-semibold text-white">{ev.event}</td>
                            <td className="py-2.5">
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
                            <td className="py-2.5 font-mono font-bold text-signal-trade">{ev.actual ?? '—'}</td>
                            <td className="py-2.5 font-mono text-slate-200">{ev.forecast ?? '—'}</td>
                            <td className="py-2.5 font-mono text-slate-400">{ev.previous ?? '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="tk-card-gold flex items-center gap-3 px-5 py-3.5 text-xs text-slate-200">
                <Sparkles className="h-4 w-4 text-gold shrink-0" />
                <span>
                  <strong className="text-gold-bright">AI Event Insight:</strong> High-impact US GDP and Core PCE prints increase overnight gap sensitivity in NIFTY IT, USD/INR, and BANKNIFTY. Avoid oversized leveraged exposure right before release windows.
                </span>
              </div>
            </div>

            {/* Right Inspector */}
            {selected && (
              <div className="xl:col-span-4 tk-card-gold p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-bold text-white">{selected.event}</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {selected.date} · {selected.timeIst} (IST)
                    </p>
                  </div>
                  <span className="rounded-full bg-red-950/60 border border-red-500/40 px-2.5 py-0.5 text-[10px] font-bold text-signal-notrade">
                    {selected.impact} Impact
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-slate-300">{selected.description}</p>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-2.5">
                    <div className="text-[10px] text-slate-400">Actual</div>
                    <div className="font-mono text-sm font-bold text-signal-trade">{selected.actual ?? 'Pending'}</div>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-surface-input p-2.5">
                    <div className="text-[10px] text-slate-400">Forecast</div>
                    <div className="font-mono text-sm font-bold text-white">{selected.forecast ?? '—'}</div>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-surface-input p-2.5">
                    <div className="text-[10px] text-slate-400">Previous</div>
                    <div className="font-mono text-sm font-bold text-slate-300">{selected.previous ?? '—'}</div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-gold-bright mb-2">Market Impact (Historical)</h3>
                  <div className="space-y-1.5 text-xs">
                    {selected.historicalImpacts.map((imp) => (
                      <div key={imp.asset} className="flex justify-between border-b border-slate-800/60 pb-1">
                        <span className="text-slate-200">{imp.asset}</span>
                        <span className="font-mono text-signal-trade">{imp.avgMove}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-white mb-2">Historical Trend</h3>
                  <EChartsBox
                    height={160}
                    option={{
                      grid: { left: 32, right: 12, top: 14, bottom: 24 },
                      xAxis: {
                        type: 'category',
                        data: selected.historicalTrend.map((p) => p.period),
                        axisLabel: { color: '#94A3B8', fontSize: 10 },
                      },
                      yAxis: {
                        type: 'value',
                        axisLabel: { color: '#94A3B8', fontSize: 10 },
                        splitLine: { lineStyle: { color: 'rgba(30,41,59,0.5)' } },
                      },
                      series: [
                        {
                          type: 'bar',
                          data: selected.historicalTrend.map((p) => p.value),
                          itemStyle: { color: '#1AD079', borderRadius: [4, 4, 0, 0] },
                        },
                      ],
                    }}
                  />
                </div>

                <Link
                  href="/ai/scanner"
                  className="tk-gold-cta flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-bold"
                >
                  Open AI Scanner with Event Context →
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
