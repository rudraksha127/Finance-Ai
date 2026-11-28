'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Lock, ShieldCheck, Target } from 'lucide-react';
import { toast } from 'sonner';
import type { RiskCalculationResult } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { PlannerSubNav } from '@/components/planner/planner-sub-nav';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/utils';

function TradePlannerInner() {
  const router = useRouter();
  const params = useSearchParams();
  const qc = useQueryClient();

  const [symbol, setSymbol] = useState(params.get('symbol') || 'RELIANCE');
  const [direction, setDirection] = useState<'BULLISH' | 'BEARISH'>('BULLISH');
  const [capital, setCapital] = useState(500000);
  const [maxRiskPct, setMaxRiskPct] = useState(1.5);
  const [entryPrice, setEntryPrice] = useState(Number(params.get('entry')) || 2512.4);
  const [stopLoss, setStopLoss] = useState(Number(params.get('sl')) || 2482);
  const [targetPrice, setTargetPrice] = useState(Number(params.get('target')) || 2578);
  const [notes, setNotes] = useState('Breakout setup with defined invalidation stop.');
  const [invalidationRule, setInvalidationRule] = useState(
    'Close below stop-loss on 15m timeframe invalidates setup.',
  );
  const [calc, setCalc] = useState<RiskCalculationResult | null>(null);

  useEffect(() => {
    const t = setTimeout(async () => {
      if (entryPrice <= 0 || stopLoss <= 0 || targetPrice <= 0 || entryPrice === stopLoss) return;
      try {
        const res = await apiFetch<RiskCalculationResult>('/trade-planner/calculate-risk', {
          method: 'POST',
          json: {
            symbol,
            accountCapital: capital,
            riskPerTradePct: maxRiskPct,
            entryPrice,
            stopLoss,
            targetPrice,
            direction,
          },
        });
        setCalc(res);
      } catch {
        // Ignore transient invalid intermediate edits
      }
    }, 200);
    return () => clearTimeout(t);
  }, [symbol, direction, capital, maxRiskPct, entryPrice, stopLoss, targetPrice]);

  const savePlanMutation = useMutation({
    mutationFn: () =>
      apiFetch('/trade-planner', {
        method: 'POST',
        json: {
          symbol: symbol.toUpperCase(),
          direction,
          accountCapital: capital,
          riskPerTradePct: maxRiskPct,
          entryPrice,
          entryRangeLow: Number((entryPrice * 0.997).toFixed(2)),
          entryRangeHigh: Number((entryPrice * 1.003).toFixed(2)),
          targetPrice,
          stopLoss,
          notes,
          invalidationRule,
          decisionAtPlan: 'TRADE',
        },
      }),
    onSuccess: () => {
      toast.success('Manual Trade Plan saved! Zero autonomous orders placed.');
      void qc.invalidateQueries({ queryKey: ['trade-plans'] });
      router.push('/planner/tracker');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Unable to save trade plan'),
  });

  return (
    <AppShell
      title="Trade Planner"
      subtitle="Build structured manual trade plans with authoritative risk sizing and invalidation rules."
      icon={<Target className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <PlannerSubNav />

        <div className="flex items-center gap-2 rounded-xl border border-gold/30 bg-gold/10 px-4 py-2.5 text-xs text-gold-bright">
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            <strong>Human-in-the-Loop Execution Policy:</strong> Saving a Trade Plan tracks your setup internally. You must manually enter any live order directly in your external broker terminal.
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left Form */}
          <div className="xl:col-span-7 tk-card p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-white">Setup Parameters</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div>
                <label className="mb-1 block text-slate-400">Instrument Symbol</label>
                <input
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2.5 font-mono font-bold text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Directional Bias</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['BULLISH', 'BEARISH'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDirection(d)}
                      className={cn(
                        'rounded-xl border py-2.5 font-bold',
                        direction === d
                          ? d === 'BULLISH'
                            ? 'border-signal-trade bg-[#0C2A1F] text-signal-trade'
                            : 'border-signal-notrade bg-[#2D1217] text-signal-notrade'
                          : 'border-slate-700 bg-surface-input text-slate-400',
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-slate-400">Allocated Capital (₹)</label>
                <input
                  type="number"
                  value={capital}
                  onChange={(e) => setCapital(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Max Risk Per Trade (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={maxRiskPct}
                  onChange={(e) => setMaxRiskPct(Number(e.target.value) || 0.5)}
                  className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2.5 font-mono text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-slate-400">Planned Entry Price (₹)</label>
                <input
                  type="number"
                  step="0.05"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2.5 font-mono text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Stop-Loss Level (₹)</label>
                <input
                  type="number"
                  step="0.05"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-red-500/40 bg-surface-input px-3 py-2.5 font-mono text-signal-notrade"
                />
              </div>

              <div>
                <label className="mb-1 block text-slate-400">Target Objective (₹)</label>
                <input
                  type="number"
                  step="0.05"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-emerald-500/40 bg-surface-input px-3 py-2.5 font-mono text-signal-trade"
                />
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-slate-400">Invalidation Rule (Required)</label>
                <input
                  value={invalidationRule}
                  onChange={(e) => setInvalidationRule(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2.5 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Execution Thesis &amp; Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 text-white"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={savePlanMutation.isPending}
              onClick={() => savePlanMutation.mutate()}
              className="tk-gold-cta w-full rounded-full py-3 text-sm font-bold disabled:opacity-60"
            >
              {savePlanMutation.isPending ? 'Saving Trade Plan...' : 'Save Manual Trade Plan'}
            </button>
          </div>

          {/* Right Computed Sizing Card */}
          <div className="xl:col-span-5 tk-card-gold p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-gold-bright flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-gold" /> Authoritative Risk Output
            </h2>
            {calc ? (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-800 bg-surface-input p-3.5">
                    <span className="text-slate-400 block">Recommended Qty</span>
                    <strong className="font-mono text-2xl text-white">
                      {calc.recommendedQuantity} shares
                    </strong>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-surface-input p-3.5">
                    <span className="text-slate-400 block">Risk / Reward</span>
                    <strong
                      className={cn(
                        'font-mono text-2xl',
                        calc.riskRewardRatio >= 1.5 ? 'text-signal-trade' : 'text-gold',
                      )}
                    >
                      1 : {calc.riskRewardRatio}
                    </strong>
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-800 pt-3">
                  <div className="flex justify-between"><span className="text-slate-400">Max Capital at Risk</span><strong className="font-mono text-signal-notrade">{formatCurrency(calc.riskAmount, 'INR')} ({calc.exposurePctOfCapital}% exp)</strong></div>
                  <div className="flex justify-between"><span className="text-slate-400">Projected Reward</span><strong className="font-mono text-signal-trade">{formatCurrency(calc.expectedProfitAtTarget, 'INR')}</strong></div>
                  <div className="flex justify-between"><span className="text-slate-400">Required Position Value</span><strong className="font-mono text-white">{formatCurrency(calc.positionExposure, 'INR')}</strong></div>
                  <div className="flex justify-between"><span className="text-slate-400">Expected Loss at Stop</span><strong className="font-mono text-signal-notrade">{formatCurrency(calc.expectedLossAtStop, 'INR')}</strong></div>
                  <div className="flex justify-between"><span className="text-slate-400">Guardrail Verdict</span><strong className="font-mono text-gold">{calc.verdict}</strong></div>
                </div>

                {calc.warnings.length > 0 && (
                  <div className="space-y-1.5 rounded-xl border border-amber-500/40 bg-amber-950/30 p-3 text-amber-200">
                    <div className="flex items-center gap-1.5 font-bold">
                      <AlertTriangle className="h-4 w-4 text-gold" /> Risk Warnings
                    </div>
                    {calc.warnings.map((w) => (
                      <p key={w}>{w}</p>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Enter valid entry, stop-loss, and target prices to calculate position size.</p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default function TradePlannerPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <TradePlannerInner />
    </Suspense>
  );
}
