'use client';

import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { PlannerSubNav } from '@/components/planner/planner-sub-nav';

export default function PlannerLevelsPage() {
  const [entry, setEntry] = useState(2512.4);
  const [atr, setAtr] = useState(38.5);

  const conservativeSl = Number((entry - atr * 0.8).toFixed(2));
  const structuralSl = Number((entry - atr * 1.2).toFixed(2));
  const t1 = Number((entry + atr * 1.6).toFixed(2));
  const t2 = Number((entry + atr * 2.5).toFixed(2));

  return (
    <AppShell
      title="Entry, Target & Stop-Loss Analysis"
      subtitle="ATR-calibrated entry zone, invalidation stop bands, and staged profit targets."
      icon={<Layers className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <PlannerSubNav />

        <div className="tk-card max-w-3xl p-6 space-y-5 text-xs">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-slate-400">Reference Entry Price (₹)</label>
              <input
                type="number"
                value={entry}
                onChange={(e) => setEntry(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-400">14-Period ATR (₹)</label>
              <input
                type="number"
                value={atr}
                onChange={(e) => setAtr(Number(e.target.value) || 1)}
                className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-red-500/35 bg-red-950/30 p-3.5">
              <span className="text-slate-400 block">Tight SL (0.8 ATR)</span>
              <strong className="font-mono text-lg text-signal-notrade">₹{conservativeSl}</strong>
            </div>
            <div className="rounded-xl border border-red-500/35 bg-red-950/30 p-3.5">
              <span className="text-slate-400 block">Structural SL (1.2 ATR)</span>
              <strong className="font-mono text-lg text-signal-notrade">₹{structuralSl}</strong>
            </div>
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/30 p-3.5">
              <span className="text-slate-400 block">Target 1 (1.6 ATR)</span>
              <strong className="font-mono text-lg text-signal-trade">₹{t1}</strong>
            </div>
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/30 p-3.5">
              <span className="text-slate-400 block">Target 2 (2.5 ATR)</span>
              <strong className="font-mono text-lg text-signal-trade">₹{t2}</strong>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
