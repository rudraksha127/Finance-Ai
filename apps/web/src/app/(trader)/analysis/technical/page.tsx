'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { ChartsSubNav } from '@/components/markets/charts-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

interface TechnicalResponse {
  instrument: { symbol: string; name: string; lastPrice: number; changePct: number };
  technicals: {
    rsi14: number;
    macd: number;
    macdSignal: number;
    ema20: number;
    sma50: number;
    sma200: number;
    atr14: number;
    pivot: number;
    support1: number;
    resistance1: number;
  };
}

export default function TechnicalAnalysisPage() {
  const [symbol, setSymbol] = useState('RELIANCE');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['technical', symbol],
    queryFn: () => apiFetch<TechnicalResponse>(`/markets/technical/${symbol}`),
  });

  const t = data?.technicals;
  const price = data?.instrument.lastPrice ?? 0;

  return (
    <AppShell
      title="Technical Analysis"
      subtitle="Moving averages, momentum oscillators, volatility, and key pivot levels."
      icon={<Activity className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <ChartsSubNav />

        <div className="tk-card flex items-center justify-between px-4 py-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-slate-400">Instrument:</span>
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="rounded-lg border border-gold/40 bg-surface-input px-3 py-1.5 font-bold text-white"
            >
              {['RELIANCE', 'HDFCBANK', 'TCS', 'INFY', 'SBIN', 'HINDALCO'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <span className="font-mono text-white font-bold">
            LTP: ₹{price.toLocaleString('en-IN')}
          </span>
        </div>

        {error ? (
          <ErrorState message="Unable to compute technical indicators" onRetry={() => void refetch()} />
        ) : isLoading || !t ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="tk-card p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-gold-bright">Oscillators</h2>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-300">RSI (14)</span>
                  <span className={cn('font-mono font-bold', t.rsi14 > 55 ? 'text-signal-trade' : t.rsi14 < 40 ? 'text-signal-notrade' : 'text-gold')}>
                    {t.rsi14} ({t.rsi14 > 55 ? 'Bullish' : t.rsi14 < 40 ? 'Weak' : 'Neutral'})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">MACD (12,26,9)</span>
                  <span className={cn('font-mono font-bold', t.macd >= t.macdSignal ? 'text-signal-trade' : 'text-signal-notrade')}>
                    {t.macd} vs {t.macdSignal}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">ATR (14) Volatility</span>
                  <span className="font-mono text-white">{t.atr14}</span>
                </div>
              </div>
            </div>

            <div className="tk-card p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-gold-bright">Moving Averages</h2>
              <div className="space-y-2.5 text-xs">
                {[
                  { label: 'EMA 20', val: t.ema20 },
                  { label: 'SMA 50', val: t.sma50 },
                  { label: 'SMA 200', val: t.sma200 },
                ].map((ma) => (
                  <div key={ma.label} className="flex justify-between">
                    <span className="text-slate-300">{ma.label}</span>
                    <span className="font-mono text-white">
                      ₹{ma.val}{' '}
                      <span className={price >= ma.val ? 'text-signal-trade' : 'text-signal-notrade'}>
                        ({price >= ma.val ? 'Above' : 'Below'})
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="tk-card p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-gold-bright">Classic Pivots</h2>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between"><span className="text-slate-300">Resistance R1</span><span className="font-mono font-bold text-signal-notrade">₹{t.resistance1}</span></div>
                <div className="flex justify-between"><span className="text-slate-300">Pivot Point P</span><span className="font-mono font-bold text-gold">₹{t.pivot}</span></div>
                <div className="flex justify-between"><span className="text-slate-300">Support S1</span><span className="font-mono font-bold text-signal-trade">₹{t.support1}</span></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
