'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { CandlestickChart as CandleIcon, Sparkles } from 'lucide-react';
import type { CandleBar, DataProvenance, InstrumentSummary } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { ChartsSubNav } from '@/components/markets/charts-sub-nav';
import { CandlestickChart } from '@/components/charts/market-charts';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

const SYMBOLS = ['RELIANCE', 'HDFCBANK', 'TCS', 'INFY', 'ICICIBANK', 'SBIN', 'ADANIENT', 'HINDALCO'];

export default function AdvancedChartsPage() {
  const [symbol, setSymbol] = useState('RELIANCE');
  const [timeframe, setTimeframe] = useState('15m');
  const [showEma, setShowEma] = useState(true);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['charts', symbol],
    queryFn: () =>
      apiFetch<{ instrument: InstrumentSummary; candles: CandleBar[]; provenance: DataProvenance }>(
        `/markets/instruments/${symbol}`,
      ),
  });

  return (
    <AppShell
      title="Advanced Charts"
      subtitle="Multi-timeframe candlestick charting with overlay controls and AI context."
      icon={<CandleIcon className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <ChartsSubNav />

        {/* Toolbar */}
        <div className="tk-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="rounded-lg border border-gold/40 bg-surface-input px-3 py-1.5 font-bold text-white"
            >
              {SYMBOLS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-surface-input p-1">
              {['5m', '15m', '1h', '1D', '1W'].map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={cn(
                    'rounded px-2.5 py-1 font-semibold',
                    timeframe === tf ? 'bg-gold text-[#0B0F17]' : 'text-slate-400 hover:text-white',
                  )}
                >
                  {tf}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showEma}
                onChange={(e) => setShowEma(e.target.checked)}
                className="accent-amber-400"
              />
              <span>20-EMA Overlay</span>
            </label>
          </div>

          <Link
            href={`/ai/analysis/${symbol}`}
            className="tk-gold-cta inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-bold"
          >
            <Sparkles className="h-3.5 w-3.5" /> Inspect AI Setup
          </Link>
        </div>

        {error ? (
          <ErrorState message="Unable to fetch chart data" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-96" />
        ) : (
          <div className="tk-card p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-3">
                <h2 className="font-display text-xl font-bold text-white">
                  {data.instrument.symbol} ({timeframe})
                </h2>
                <span className="font-mono text-lg font-bold text-white">
                  {formatCurrency(data.instrument.lastPrice, data.instrument.currency)}
                </span>
                <span
                  className={cn(
                    'font-mono text-xs font-bold',
                    data.instrument.changePct >= 0 ? 'text-signal-trade' : 'text-signal-notrade',
                  )}
                >
                  {formatSignedPct(data.instrument.changePct)}
                </span>
              </div>
              <span className="text-xs text-slate-400">
                Provenance: <strong className="text-gold">{data.provenance}</strong>
              </span>
            </div>
            <CandlestickChart candles={data.candles} height={420} showEma={showEma} />
          </div>
        )}
      </div>
    </AppShell>
  );
}
