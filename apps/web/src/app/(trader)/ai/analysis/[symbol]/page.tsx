'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Cpu, Scale, Sparkles, Target } from 'lucide-react';
import type { AiOpportunity } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { SignalBadge } from '@/components/feedback/signal-badge';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/utils';

interface StockAnalysisPayload {
  opportunity: AiOpportunity;
  predictionHistory: Array<{
    date: string;
    decision: string;
    actualMovePct: number;
    accuracyLabel: string;
  }>;
  newsImpacts: Array<{
    headline: string;
    sentiment: string;
    impactScore: string;
    timeAgo: string;
  }>;
}

interface MpfmDetailPayload {
  mpfm: {
    regime: string;
    aggregateRawScore: number;
    calibratedBullishProbability: number;
    compositeScore0to100: number;
    conflictIndex: number;
    unavailableDependencies: string[];
    specialistOutputs: Array<{
      modelId: string;
      domain: string;
      version: string;
      status: 'OK' | 'UNAVAILABLE';
      rawScore: number;
      calibratedProbability: number;
      confidenceLabel: string;
      regimeWeight: number;
      rationale: string;
    }>;
  };
  philosophies: Array<{
    philosophyId: string;
    name: string;
    applicable: boolean;
    score: number;
    passedRules: string[];
    failedRules: string[];
  }>;
}

export default function CompleteAiStockAnalysisPage({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = use(params);
  const cleanSymbol = decodeURIComponent(symbol).toUpperCase();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['ai', 'analysis', cleanSymbol],
    queryFn: () => apiFetch<StockAnalysisPayload>(`/ai/analysis/${cleanSymbol}`),
  });

  const mpfmQuery = useQuery({
    queryKey: ['intelligence', 'mpfm', cleanSymbol],
    queryFn: () => apiFetch<MpfmDetailPayload>(`/intelligence/mpfm/${cleanSymbol}`),
  });

  return (
    <AppShell
      title={`${cleanSymbol} — Complete AI & MPFM Analysis`}
      subtitle="Multi-Philosophy Financial Model specialist scores, regime weights, philosophy rule evaluation, and manual planning handoff."
      icon={<Sparkles className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        {error ? (
          <ErrorState message={`Unable to analyze ${cleanSymbol}`} onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-72" />
        ) : (
          <>
            <div className="tk-card-gold p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-display text-2xl font-extrabold text-white">
                    {data.opportunity.symbol}
                  </h2>
                  <SignalBadge
                    decision={data.opportunity.decision}
                    direction={data.opportunity.direction}
                    size="md"
                  />
                  {mpfmQuery.data && (
                    <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-mono text-xs text-gold-bright">
                      Regime: {mpfmQuery.data.mpfm.regime} · Conflict: {mpfmQuery.data.mpfm.conflictIndex}
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-slate-200">
                  {data.opportunity.plainEnglishSummary}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/ai/forecast/${cleanSymbol}`}
                  className="rounded-full border border-slate-700 bg-surface-input px-4 py-2 text-xs font-semibold text-white hover:border-gold/40"
                >
                  Scenario Horizons
                </Link>
                <Link
                  href={`/planner?symbol=${cleanSymbol}&entry=${data.opportunity.entryZone[1]}&sl=${data.opportunity.stopLoss}&target=${data.opportunity.targetPrice}`}
                  className="tk-gold-cta inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold"
                >
                  <Target className="h-3.5 w-3.5" /> Plan Setup
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="tk-card p-5 space-y-3">
                <h3 className="font-display text-sm font-bold text-white">Key Trade Levels</h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-surface-input p-3">
                    <span className="text-slate-400 block">Current Price</span>
                    <strong className="font-mono text-base text-white">
                      {formatCurrency(data.opportunity.lastPrice, 'INR')}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-surface-input p-3">
                    <span className="text-slate-400 block">Entry Window</span>
                    <strong className="font-mono text-base text-gold">
                      ₹{data.opportunity.entryZone[0]}–{data.opportunity.entryZone[1]}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-surface-input p-3">
                    <span className="text-slate-400 block">Target Objective</span>
                    <strong className="font-mono text-base text-signal-trade">
                      ₹{data.opportunity.targetPrice}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-surface-input p-3">
                    <span className="text-slate-400 block">Invalidation Stop</span>
                    <strong className="font-mono text-base text-signal-notrade">
                      ₹{data.opportunity.stopLoss}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="tk-card p-5 space-y-3">
                <h3 className="font-display text-sm font-bold text-white">Recent News &amp; Event Impact</h3>
                <div className="space-y-2.5 text-xs">
                  {data.newsImpacts.map((n) => (
                    <div key={n.headline} className="rounded-xl border border-slate-800 bg-surface-input p-3">
                      <div className="font-semibold text-white">{n.headline}</div>
                      <div className="mt-1 flex items-center justify-between text-slate-400">
                        <span>{n.sentiment} · {n.timeAgo}</span>
                        <span className="font-mono font-bold text-gold">{n.impactScore}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* MPFM Multi-Specialist Breakdown */}
            {mpfmQuery.data && (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                <div className="xl:col-span-7 tk-card p-5 space-y-3 overflow-x-auto">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
                      <Cpu className="h-4 w-4 text-gold" /> MPFM Specialist Model Breakdown
                    </h3>
                    <span className="font-mono text-xs text-gold-bright">
                      Calibrated Prob: {(mpfmQuery.data.mpfm.calibratedBullishProbability * 100).toFixed(1)}%
                    </span>
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 text-slate-400">
                      <tr>
                        <th className="py-2">Domain</th>
                        <th className="py-2">Status</th>
                        <th className="py-2 text-right">Weight</th>
                        <th className="py-2 text-right">Raw Score</th>
                        <th className="py-2 text-right">Cal. Prob</th>
                        <th className="py-2">Evidence</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {mpfmQuery.data.mpfm.specialistOutputs.map((sp) => (
                        <tr key={sp.modelId}>
                          <td className="py-2 font-semibold text-white">{sp.domain}</td>
                          <td className="py-2">
                            <span
                              className={cn(
                                'rounded-full px-2 py-0.5 text-[10px] font-bold',
                                sp.status === 'OK'
                                  ? 'bg-[#0C2A1F] text-signal-trade'
                                  : 'bg-slate-800 text-amber-300',
                              )}
                            >
                              {sp.status}
                            </span>
                          </td>
                          <td className="py-2 text-right font-mono text-slate-300">{(sp.regimeWeight * 100).toFixed(0)}%</td>
                          <td className={cn('py-2 text-right font-mono font-bold', sp.rawScore >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                            {sp.rawScore}
                          </td>
                          <td className="py-2 text-right font-mono text-gold">{(sp.calibratedProbability * 100).toFixed(0)}%</td>
                          <td className="py-2 text-slate-300 max-w-xs truncate">{sp.rationale}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="xl:col-span-5 tk-card p-5 space-y-3 text-xs">
                  <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
                    <Scale className="h-4 w-4 text-gold" /> Philosophy Rule Evaluations
                  </h3>
                  {mpfmQuery.data.philosophies.map((p) => (
                    <div key={p.philosophyId} className="rounded-xl border border-slate-800 bg-surface-input p-3 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <strong className="text-white">{p.name}</strong>
                        <span className={cn('font-mono font-bold', p.score >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                          Score: {p.score}
                        </span>
                      </div>
                      {p.passedRules.length > 0 && (
                        <div className="text-emerald-300">✓ {p.passedRules.join(' · ')}</div>
                      )}
                      {p.failedRules.length > 0 && (
                        <div className="text-slate-400">✕ {p.failedRules.join(' · ')}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
