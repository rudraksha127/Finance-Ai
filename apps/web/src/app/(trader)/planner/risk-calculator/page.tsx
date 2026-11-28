'use client';

import React, { useState } from 'react';
import { Calculator } from 'lucide-react';
import type { RiskCalculationResult } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { PlannerSubNav } from '@/components/planner/planner-sub-nav';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency } from '@/lib/format';

export default function RiskCalculatorPage() {
  const [capital, setCapital] = useState(500000);
  const [riskPct, setRiskPct] = useState(1.5);
  const [entry, setEntry] = useState(1742);
  const [sl, setSl] = useState(1715);
  const [target, setTarget] = useState(1798);
  const [result, setResult] = useState<RiskCalculationResult | null>(null);

  const handleCompute = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<RiskCalculationResult>('/trade-planner/calculate-risk', {
      method: 'POST',
      json: {
        symbol: 'CUSTOM',
        accountCapital: capital,
        riskPerTradePct: riskPct,
        entryPrice: entry,
        stopLoss: sl,
        targetPrice: target,
        direction: target >= entry ? 'BULLISH' : 'BEARISH',
      },
    });
    setResult(res);
  };

  return (
    <AppShell
      title="Risk & Position Sizing Calculator"
      subtitle="Calculate exact share quantities, risk exposure, and breakeven prices before placing any order."
      icon={<Calculator className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <PlannerSubNav />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <form onSubmit={handleCompute} className="tk-card p-6 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-slate-400">Account Capital (₹)</label>
                <input type="number" value={capital} onChange={(e) => setCapital(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Risk Per Trade (%)</label>
                <input type="number" step="0.1" value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Entry (₹)</label>
                <input type="number" step="0.1" value={entry} onChange={(e) => setEntry(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Stop-Loss (₹)</label>
                <input type="number" step="0.1" value={sl} onChange={(e) => setSl(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-slate-400">Target (₹)</label>
                <input type="number" step="0.1" value={target} onChange={(e) => setTarget(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" />
              </div>
            </div>
            <button type="submit" className="tk-gold-cta w-full rounded-full py-2.5 text-sm font-bold">
              Calculate Position Size
            </button>
          </form>

          <div className="tk-card-gold p-6 space-y-3 text-xs">
            <h2 className="font-display text-base font-bold text-gold-bright">Calculation Result</h2>
            {result ? (
              <div className="space-y-2.5">
                <div className="flex justify-between"><span className="text-slate-400">Recommended Quantity</span><strong className="font-mono text-lg text-white">{result.recommendedQuantity} shares</strong></div>
                <div className="flex justify-between"><span className="text-slate-400">Risk / Reward Ratio</span><strong className="font-mono text-signal-trade">1 : {result.riskRewardRatio}</strong></div>
                <div className="flex justify-between"><span className="text-slate-400">Risk Amount</span><strong className="font-mono text-signal-notrade">{formatCurrency(result.riskAmount, 'INR')}</strong></div>
                <div className="flex justify-between"><span className="text-slate-400">Position Exposure</span><strong className="font-mono text-white">{formatCurrency(result.positionExposure, 'INR')}</strong></div>
                <div className="flex justify-between"><span className="text-slate-400">Expected Profit at Target</span><strong className="font-mono text-signal-trade">{formatCurrency(result.expectedProfitAtTarget, 'INR')}</strong></div>
              </div>
            ) : (
              <p className="text-slate-400">Submit inputs to compute authoritative sizing.</p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
