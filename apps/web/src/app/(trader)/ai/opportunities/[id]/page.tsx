'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, ArrowLeft, CheckCircle2, ShieldAlert, Target } from 'lucide-react';
import type { AiOpportunity } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { SignalBadge } from '@/components/feedback/signal-badge';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['ai', 'opportunity', id],
    queryFn: () => apiFetch<AiOpportunity>(`/ai/opportunities/${id}`),
  });

  return (
    <AppShell
      title={data ? `${data.symbol} — Opportunity Thesis` : 'Opportunity Details'}
      subtitle="Full evidence breakdown, conflicting risks, 5–30 minute horizon scenarios, and manual planning handoff."
      icon={<Target className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <Link href="/ai/scanner" className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-gold-bright">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to AI Scanner
        </Link>

        {error ? (
          <ErrorState message="Opportunity not found" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-80" />
        ) : (
          <div className="space-y-5">
            {/* Hero Summary */}
            <div className="tk-card-gold p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-2xl font-extrabold text-white">{data.symbol}</h2>
                  <SignalBadge decision={data.decision} direction={data.direction} size="md" />
                  <span className="rounded-full border border-slate-700 bg-surface-input px-3 py-1 font-mono text-xs text-gold">
                    Score {data.score}/100 · Conf {data.confidencePct}%
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-200">{data.setupTitle}</p>
                <p className="max-w-3xl text-xs leading-relaxed text-slate-300">
                  {data.plainEnglishSummary}
                </p>
              </div>

              <div className="text-right space-y-2">
                <div className="font-mono text-3xl font-extrabold text-white">
                  {formatCurrency(data.lastPrice, 'INR')}
                </div>
                <div className={cn('font-mono text-sm font-bold', data.changePct >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                  {formatSignedPct(data.changePct)}
                </div>
                <Link
                  href={`/planner?symbol=${data.symbol}&entry=${data.entryZone[1]}&sl=${data.stopLoss}&target=${data.targetPrice}`}
                  className="tk-gold-cta inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold"
                >
                  Open in Trade Planner →
                </Link>
              </div>
            </div>

            {/* Evidence & Warnings */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="tk-card p-5 space-y-3">
                <h3 className="font-display text-sm font-bold text-signal-trade flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" /> Supporting Evidence
                </h3>
                <ul className="space-y-2 text-xs text-slate-200">
                  {data.supportingEvidence.map((item) => (
                    <li key={item} className="rounded-lg border border-emerald-500/20 bg-emerald-950/20 p-2.5">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="tk-card p-5 space-y-3">
                <h3 className="font-display text-sm font-bold text-gold flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" /> Conflicting Signals
                </h3>
                <ul className="space-y-2 text-xs text-slate-200">
                  {data.conflictingEvidence.map((item) => (
                    <li key={item} className="rounded-lg border border-amber-500/20 bg-amber-950/20 p-2.5">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="tk-card p-5 space-y-3">
                <h3 className="font-display text-sm font-bold text-signal-notrade flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4" /> Risk Warnings &amp; Invalidation
                </h3>
                <ul className="space-y-2 text-xs text-slate-200">
                  {data.riskWarnings.map((item) => (
                    <li key={item} className="rounded-lg border border-red-500/20 bg-red-950/20 p-2.5">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 5m, 10m, 15m, 30m Scenario Horizons */}
            <div className="tk-card p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-white">
                Short-Horizon Scenarios (5m · 10m · 15m · 30m)
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {data.horizons.map((h) => (
                  <div key={h.horizon} className="rounded-xl border border-slate-800 bg-surface-input p-4 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-extrabold text-gold">{h.horizon} Horizon</span>
                      <span className="font-mono text-slate-300">{h.probabilityPct}% prob</span>
                    </div>
                    <div className="text-white font-semibold">
                      Bias: {h.bias} ({h.expectedMovePct >= 0 ? '+' : ''}
                      {h.expectedMovePct}%)
                    </div>
                    <div className="text-slate-400">Zone: {h.targetZone}</div>
                    <div className="text-signal-notrade">Invalid: {h.invalidationZone}</div>
                    <p className="text-slate-300 pt-1">{h.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
