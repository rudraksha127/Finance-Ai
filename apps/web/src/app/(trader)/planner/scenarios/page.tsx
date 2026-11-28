'use client';

import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { PlannerSubNav } from '@/components/planner/planner-sub-nav';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function PlannerScenariosPage() {
  const [entry, setEntry] = useState(2512.4);
  const [qty, setQty] = useState(200);
  const [sl, setSl] = useState(2482);
  const [target, setTarget] = useState(2578);

  const scenarios = [
    { label: 'Stop-Loss Sweep (-1.5x Risk)', price: Number((sl - (entry - sl) * 0.5).toFixed(2)) },
    { label: 'Planned Stop-Loss Hit', price: sl },
    { label: 'Flat / Time Exit', price: entry },
    { label: 'Partial Target (50% Move)', price: Number(((entry + target) / 2).toFixed(2)) },
    { label: 'Full Target Objective', price: target },
  ];

  return (
    <AppShell
      title="Scenario & Payoff Simulation"
      subtitle="Stress-test your planned position across favorable and adverse price outcomes."
      icon={<Shield className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <PlannerSubNav />

        <div className="tk-card p-6 space-y-5 text-xs">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div><label className="text-slate-400 block mb-1">Entry (₹)</label><input type="number" value={entry} onChange={(e) => setEntry(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
            <div><label className="text-slate-400 block mb-1">Quantity</label><input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
            <div><label className="text-slate-400 block mb-1">Stop-Loss (₹)</label><input type="number" value={sl} onChange={(e) => setSl(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
            <div><label className="text-slate-400 block mb-1">Target (₹)</label><input type="number" value={target} onChange={(e) => setTarget(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
          </div>

          <table className="w-full text-left">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2">Scenario</th>
                <th className="py-2 text-right">Exit Price</th>
                <th className="py-2 text-right">Net P&amp;L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {scenarios.map((s) => {
                const pnl = (s.price - entry) * qty;
                return (
                  <tr key={s.label}>
                    <td className="py-2.5 font-semibold text-white">{s.label}</td>
                    <td className="py-2.5 text-right font-mono text-slate-300">₹{s.price}</td>
                    <td className={cn('py-2.5 text-right font-mono font-bold', pnl > 0 ? 'text-signal-trade' : pnl < 0 ? 'text-signal-notrade' : 'text-slate-400')}>
                      {formatCurrency(pnl, 'INR', { signed: true })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
