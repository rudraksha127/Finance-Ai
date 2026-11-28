'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusSquare } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { ResearchSubNav } from '@/components/research/research-sub-nav';
import { apiFetch } from '@/lib/api-client';

export default function StrategyBuilderPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'MOMENTUM' | 'MEAN_REVERSION' | 'BREAKOUT' | 'MULTI_PHILOSOPHY'>('BREAKOUT');
  const [timeframe, setTimeframe] = useState('15m');
  const [description, setDescription] = useState('');
  const [entryRule, setEntryRule] = useState('Price closes above 20-EMA with 1.5x average volume');
  const [exitRule, setExitRule] = useState('Exit 50% at 2.0R and trail remainder');
  const [riskRule, setRiskRule] = useState('Max 1.5% capital risk per trade');

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch('/research/strategies', {
        method: 'POST',
        json: {
          name,
          category,
          timeframe,
          description,
          entryRules: [entryRule],
          exitRules: [exitRule],
          riskRules: [riskRule],
        },
      }),
    onSuccess: () => {
      toast.success('Custom strategy created!');
      void qc.invalidateQueries({ queryKey: ['research', 'strategies'] });
      router.push('/research/strategies');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Check strategy fields'),
  });

  return (
    <AppShell
      title="Strategy Builder"
      subtitle="Define custom systematic rulesets and backtest them against historical data."
      icon={<PlusSquare className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <ResearchSubNav />

        <div className="tk-card max-w-2xl p-6 space-y-4 text-xs">
          <div>
            <label className="mb-1 block text-slate-400">Strategy Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Opening Range Momentum" className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2.5 text-white" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-slate-400">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as typeof category)} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2.5 text-white">
                <option value="BREAKOUT">Breakout</option>
                <option value="MOMENTUM">Momentum</option>
                <option value="MEAN_REVERSION">Mean Reversion</option>
                <option value="MULTI_PHILOSOPHY">Multi-Philosophy</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-slate-400">Primary Timeframe</label>
              <input value={timeframe} onChange={(e) => setTimeframe(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2.5 text-white" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Description (min 10 chars)</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe market conditions where this strategy excels..." className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 text-white" />
          </div>
          <div><label className="mb-1 block text-slate-400">Entry Rule</label><input value={entryRule} onChange={(e) => setEntryRule(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 text-white" /></div>
          <div><label className="mb-1 block text-slate-400">Exit Rule</label><input value={exitRule} onChange={(e) => setExitRule(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 text-white" /></div>
          <div><label className="mb-1 block text-slate-400">Risk Rule</label><input value={riskRule} onChange={(e) => setRiskRule(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 text-white" /></div>
          <button type="button" onClick={() => createMutation.mutate()} className="tk-gold-cta rounded-full px-6 py-2.5 font-bold">
            Save Custom Strategy
          </button>
        </div>
      </div>
    </AppShell>
  );
}
