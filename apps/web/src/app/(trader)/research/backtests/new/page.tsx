'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Play } from 'lucide-react';
import { toast } from 'sonner';
import type { BacktestRunRecord, StrategyRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { ResearchSubNav } from '@/components/research/research-sub-nav';
import { apiFetch } from '@/lib/api-client';

function BacktestConfigInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { data: strategies } = useQuery({
    queryKey: ['research', 'strategies'],
    queryFn: () => apiFetch<StrategyRecord[]>('/research/strategies'),
  });

  const [strategyId, setStrategyId] = useState(params.get('strategyId') || 'strat_mpfm_momentum');
  const [symbol, setSymbol] = useState('RELIANCE');
  const [startDate, setStartDate] = useState('2026-08-01');
  const [endDate, setEndDate] = useState('2026-11-27');
  const [initialCapital, setInitialCapital] = useState(500000);
  const [slippageBps, setSlippageBps] = useState(5);

  const runMutation = useMutation({
    mutationFn: () =>
      apiFetch<BacktestRunRecord>('/research/backtests/run', {
        method: 'POST',
        json: { strategyId, symbol, startDate, endDate, initialCapital, slippageBps, commissionPct: 0.03 },
      }),
    onSuccess: (res) => {
      toast.success('Backtest completed!');
      router.push(`/research/backtests/${res.id}`);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Backtest failed'),
  });

  return (
    <AppShell
      title="Backtest Configuration"
      subtitle="Run historical strategy validation with realistic slippage and brokerage assumptions."
      icon={<Play className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <ResearchSubNav />

        <div className="tk-card max-w-2xl p-6 space-y-4 text-xs">
          <div>
            <label className="mb-1 block text-slate-400">Strategy</label>
            <select
              value={strategyId}
              onChange={(e) => setStrategyId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2.5 text-white"
            >
              {(strategies ?? [{ id: 'strat_mpfm_momentum', name: 'MPFM Trend & Volume Breakout' }]).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="mb-1 block text-slate-400">Symbol</label><input value={symbol} onChange={(e) => setSymbol(e.target.value.toUpperCase())} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
            <div><label className="mb-1 block text-slate-400">Initial Capital (₹)</label><input type="number" value={initialCapital} onChange={(e) => setInitialCapital(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
            <div><label className="mb-1 block text-slate-400">Start Date</label><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
            <div><label className="mb-1 block text-slate-400">End Date</label><input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
            <div className="col-span-2"><label className="mb-1 block text-slate-400">Slippage (bps)</label><input type="number" value={slippageBps} onChange={(e) => setSlippageBps(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
          </div>

          <button
            type="button"
            disabled={runMutation.isPending}
            onClick={() => runMutation.mutate()}
            className="tk-gold-cta w-full rounded-full py-3 text-sm font-bold disabled:opacity-60"
          >
            {runMutation.isPending ? 'Running Simulation...' : 'Execute Backtest'}
          </button>
        </div>
      </div>
    </AppShell>
  );
}

export default function BacktestConfigPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <BacktestConfigInner />
    </Suspense>
  );
}
