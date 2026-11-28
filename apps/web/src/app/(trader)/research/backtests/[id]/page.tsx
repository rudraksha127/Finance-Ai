'use client';

import React, { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp } from 'lucide-react';
import type { BacktestRunRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { ResearchSubNav } from '@/components/research/research-sub-nav';
import { LineAreaChart } from '@/components/charts/market-charts';
import { ProvenanceBanner } from '@/components/feedback/provenance-banner';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';

interface ExtendedBacktestRecord extends BacktestRunRecord {
  quantMetrics?: {
    sharpeRatio: number;
    sortinoRatio: number;
    profitFactor: number;
    expectancyInr: number;
    balancedAccuracy: number;
    macroF1: number;
    mcc: number;
    brierScore: number;
    logLoss: number;
    turnoverPct: number;
    totalCostsInr: number;
    walkForwardWindows: Array<{ window: string; returnPct: number; winRatePct: number }>;
  };
}

export default function BacktestResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['research', 'backtests'],
    queryFn: () => apiFetch<ExtendedBacktestRecord[]>('/research/backtests'),
  });

  const run = data?.find((r) => r.id === id) ?? data?.[0] ?? null;
  const qm = run?.quantMetrics;

  return (
    <AppShell
      title="Backtest Results & Walk-Forward Diagnostics"
      subtitle="Chronological bar-by-bar simulation with slippage, transaction costs, Sortino, Brier score, and purged splits."
      icon={<TrendingUp className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <ResearchSubNav />

        {error ? (
          <ErrorState message="Unable to load backtest results" onRetry={() => void refetch()} />
        ) : isLoading || !run ? (
          <SkeletonCard className="h-72" />
        ) : (
          <>
            <ProvenanceBanner provenance={run.meta.provenance} disclaimer={run.meta.disclaimer} />

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <div className="tk-card-gold p-4"><span className="text-xs text-slate-400">Net Return</span><div className="font-mono text-xl font-bold text-signal-trade">{formatSignedPct(run.netReturnPct)}</div></div>
              <div className="tk-card p-4"><span className="text-xs text-slate-400">Benchmark</span><div className="font-mono text-xl font-bold text-slate-200">{formatSignedPct(run.benchmarkReturnPct)}</div></div>
              <div className="tk-card p-4"><span className="text-xs text-slate-400">Final Capital</span><div className="font-mono text-xl font-bold text-white">{formatCurrency(run.finalCapital, 'INR', { decimals: 0 })}</div></div>
              <div className="tk-card p-4"><span className="text-xs text-slate-400">Sharpe / Sortino</span><div className="font-mono text-xl font-bold text-gold">{run.sharpeRatio} / {qm?.sortinoRatio ?? '—'}</div></div>
              <div className="tk-card p-4"><span className="text-xs text-slate-400">Max Drawdown</span><div className="font-mono text-xl font-bold text-signal-notrade">{run.maxDrawdownPct}%</div></div>
            </div>

            <div className="tk-card p-5">
              <h2 className="font-display text-sm font-bold text-white mb-3">
                {run.strategyName} ({run.symbol}) vs Benchmark Equity Curve ({run.totalTrades} trades)
              </h2>
              <LineAreaChart
                labels={run.equityCurve.map((p) => p.date)}
                series={[
                  { name: 'Strategy', data: run.equityCurve.map((p) => p.strategy), color: '#1AD079' },
                  { name: 'Benchmark', data: run.equityCurve.map((p) => p.benchmark), color: '#F4B840' },
                ]}
                height={320}
              />
            </div>

            {qm && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 text-xs">
                <div className="tk-card p-5 space-y-2.5">
                  <h3 className="font-display text-sm font-bold text-gold-bright">Statistical &amp; Calibration Metrics</h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-lg bg-surface-input p-2.5"><span className="text-slate-400 block">Profit Factor</span><strong className="font-mono">{qm.profitFactor}</strong></div>
                    <div className="rounded-lg bg-surface-input p-2.5"><span className="text-slate-400 block">Expectancy / Trade</span><strong className="font-mono">{formatCurrency(qm.expectancyInr, 'INR', { signed: true })}</strong></div>
                    <div className="rounded-lg bg-surface-input p-2.5"><span className="text-slate-400 block">Balanced Acc / Macro-F1</span><strong className="font-mono">{qm.balancedAccuracy} / {qm.macroF1}</strong></div>
                    <div className="rounded-lg bg-surface-input p-2.5"><span className="text-slate-400 block">MCC / Brier / LogLoss</span><strong className="font-mono">{qm.mcc} / {qm.brierScore} / {qm.logLoss}</strong></div>
                    <div className="rounded-lg bg-surface-input p-2.5"><span className="text-slate-400 block">Turnover</span><strong className="font-mono">{qm.turnoverPct}%</strong></div>
                    <div className="rounded-lg bg-surface-input p-2.5"><span className="text-slate-400 block">Slippage &amp; Costs</span><strong className="font-mono text-signal-notrade">{formatCurrency(qm.totalCostsInr, 'INR')}</strong></div>
                  </div>
                </div>

                <div className="tk-card p-5 space-y-3">
                  <h3 className="font-display text-sm font-bold text-white">Walk-Forward Purged Splits</h3>
                  {qm.walkForwardWindows.map((w) => (
                    <div key={w.window} className="flex items-center justify-between rounded-xl border border-slate-800 bg-surface-input px-4 py-2.5">
                      <span className="font-semibold text-white">{w.window}</span>
                      <div className="flex gap-4 font-mono">
                        <span className="text-signal-trade">{formatSignedPct(w.returnPct)}</span>
                        <span className="text-gold">WR {w.winRatePct}%</span>
                      </div>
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
