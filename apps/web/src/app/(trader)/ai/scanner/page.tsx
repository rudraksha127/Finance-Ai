'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Sparkles, Target } from 'lucide-react';
import type { AiOpportunity, ApiMeta } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { AiSubNav } from '@/components/ai/ai-sub-nav';
import { SignalBadge } from '@/components/feedback/signal-badge';
import { ProvenanceBanner } from '@/components/feedback/provenance-banner';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

interface ScannerPayload {
  meta: ApiMeta;
  summary: {
    scannedInstruments: number;
    tradeCount: number;
    waitCount: number;
    noTradeCount: number;
  };
  items: AiOpportunity[];
}

export default function AiScannerPage() {
  const [decisionFilter, setDecisionFilter] = useState<'ALL' | 'TRADE' | 'WAIT' | 'NO_TRADE'>('ALL');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['ai', 'scanner', decisionFilter],
    queryFn: () =>
      apiFetch<ScannerPayload>(`/ai/scanner?decision=${decisionFilter}`),
  });

  return (
    <AppShell
      title="AI Opportunity Scanner"
      subtitle="Multi-Philosophy Financial Model (MPFM) live setup screening with explicit TRADE / WAIT / NO TRADE rationale."
      icon={<Sparkles className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <AiSubNav />

        {error ? (
          <ErrorState message="Unable to run AI scanner" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <>
            <ProvenanceBanner provenance={data.meta.provenance} disclaimer={data.meta.disclaimer} />

            {/* Summary KPIs + Decision Filter Tabs */}
            <div className="tk-card p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {(['ALL', 'TRADE', 'WAIT', 'NO_TRADE'] as const).map((dec) => (
                  <button
                    key={dec}
                    type="button"
                    onClick={() => setDecisionFilter(dec)}
                    className={cn(
                      'rounded-full border px-4 py-1.5 font-semibold transition-all',
                      decisionFilter === dec
                        ? 'tk-gold-cta border-transparent'
                        : 'border-slate-700 bg-surface-input text-slate-300 hover:border-gold/40',
                    )}
                  >
                    {dec === 'ALL' ? 'All Signals' : dec.replace('_', ' ')}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="text-signal-trade font-bold">TRADE: {data.summary.tradeCount}</span>
                <span className="text-gold font-bold">WAIT: {data.summary.waitCount}</span>
                <span className="text-signal-notrade font-bold">NO TRADE: {data.summary.noTradeCount}</span>
              </div>
            </div>

            {data.items.length === 0 ? (
              <EmptyState
                title="No setups match this filter"
                description="Relax your decision or universe filter to inspect additional instruments."
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {data.items.map((opp) => {
                  const pos = opp.changePct >= 0;
                  return (
                    <div key={opp.id} className="tk-card-gold p-5 flex flex-col justify-between space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <h2 className="font-display text-lg font-extrabold text-white">
                              {opp.symbol}
                            </h2>
                            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                              {opp.exchange} · {opp.timeframe}
                            </span>
                            <SignalBadge decision={opp.decision} direction={opp.direction} />
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {opp.name} — {opp.setupTitle}
                          </p>
                        </div>

                        <div className="text-right">
                          <div className="font-mono text-lg font-bold text-white">
                            {formatCurrency(opp.lastPrice, 'INR')}
                          </div>
                          <div
                            className={cn(
                              'font-mono text-xs font-semibold',
                              pos ? 'text-signal-trade' : 'text-signal-notrade',
                            )}
                          >
                            {formatSignedPct(opp.changePct)}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs leading-relaxed text-slate-200">{opp.plainEnglishSummary}</p>

                      {/* Key Levels Row */}
                      <div className="grid grid-cols-4 gap-2 rounded-xl border border-slate-800 bg-surface-input p-3 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Entry Zone</span>
                          <strong className="font-mono text-white">
                            ₹{opp.entryZone[0]}–{opp.entryZone[1]}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Target</span>
                          <strong className="font-mono text-signal-trade">₹{opp.targetPrice}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Stop-Loss</span>
                          <strong className="font-mono text-signal-notrade">₹{opp.stopLoss}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">R:R / Score</span>
                          <strong className="font-mono text-gold-bright">
                            1:{opp.riskRewardRatio} · {opp.score}
                          </strong>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/ai/opportunities/${opp.id}`}
                            className="rounded-full border border-slate-700 bg-surface-input px-4 py-1.5 text-xs font-semibold text-white hover:border-gold/40"
                          >
                            Setup Detail
                          </Link>
                          <Link
                            href={`/ai/forecast/${opp.symbol}`}
                            className="rounded-full border border-slate-700 bg-surface-input px-4 py-1.5 text-xs font-semibold text-slate-300 hover:border-gold/40"
                          >
                            5–30m Forecast
                          </Link>
                        </div>

                        <Link
                          href={`/planner?symbol=${opp.symbol}&entry=${opp.entryZone[1]}&sl=${opp.stopLoss}&target=${opp.targetPrice}`}
                          className="tk-gold-cta inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold"
                        >
                          <Target className="h-3.5 w-3.5" /> Plan Manually <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
