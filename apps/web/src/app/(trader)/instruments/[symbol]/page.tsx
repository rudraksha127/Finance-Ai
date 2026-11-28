'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CandlestickChart, Shield, Sparkles, Target } from 'lucide-react';
import type { CandleBar, DataProvenance, InstrumentSummary } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { CandlestickChart as CandleChartWidget } from '@/components/charts/market-charts';
import { ProvenanceBanner } from '@/components/feedback/provenance-banner';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatIndianVolume, formatSignedChange, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

interface InstrumentDetailPayload {
  instrument: InstrumentSummary;
  candles: CandleBar[];
  provenance: DataProvenance;
  technicals: {
    rsi14: number;
    macd: number;
    macdSignal: number;
    ema20: number;
    sma50: number;
    sma200: number;
    atr14: number;
    vwap?: number | null;
    adx14?: number | null;
    pivot: number;
    support1: number;
    resistance1: number;
    engineVersion?: string;
  };
}

interface SecurityMasterRecord {
  canonicalId: string;
  exchangeSymbol: string;
  lotSize: number;
  tickSize: number;
  tradingStatus: string;
  universeTags: string[];
}

interface CorporateActionRecord {
  id: string;
  type: string;
  effectiveDate: string;
  ratioFactor: number;
  cashDividend?: number;
  evidenceSource: string;
}

export default function InstrumentOverviewPage({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = use(params);
  const cleanSymbol = decodeURIComponent(symbol).toUpperCase();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['instrument', cleanSymbol],
    queryFn: () => apiFetch<InstrumentDetailPayload>(`/markets/instruments/${cleanSymbol}`),
  });

  const smQuery = useQuery({
    queryKey: ['security-master', cleanSymbol],
    queryFn: () => apiFetch<SecurityMasterRecord>(`/security-master/${cleanSymbol}`),
  });

  const caQuery = useQuery({
    queryKey: ['corporate-actions', cleanSymbol],
    queryFn: () => apiFetch<{ items: CorporateActionRecord[] }>(`/corporate-actions?symbol=${cleanSymbol}`),
  });

  return (
    <AppShell
      title={`${cleanSymbol} — Instrument Overview`}
      subtitle="Canonical security specs, technical indicators, fundamentals, corporate actions, and planning handoff."
      icon={<CandlestickChart className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/markets/overview"
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-gold-bright"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Markets
          </Link>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/ai/analysis/${cleanSymbol}`}
              className="tk-gold-cta inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
            >
              <Sparkles className="h-3.5 w-3.5" /> Complete AI Analysis
            </Link>
            <Link
              href={`/planner?symbol=${cleanSymbol}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold-bright hover:bg-gold/20"
            >
              <Target className="h-3.5 w-3.5" /> Plan Setup
            </Link>
          </div>
        </div>

        {error ? (
          <ErrorState
            message={error instanceof Error ? error.message : `Could not load ${cleanSymbol}`}
            onRetry={() => void refetch()}
          />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-80" />
        ) : (
          <>
            <ProvenanceBanner provenance={data.provenance} />

            {/* Header KPI Strip */}
            <div className="tk-card-gold p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-2xl font-extrabold text-white">
                    {data.instrument.symbol}
                  </h2>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                    {data.instrument.exchange}
                  </span>
                  <span className="rounded bg-gold/15 px-2 py-0.5 text-xs text-gold-bright">
                    {data.instrument.sector}
                  </span>
                  {smQuery.data && (
                    <span className="rounded border border-slate-700 bg-surface-input px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {smQuery.data.canonicalId}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{data.instrument.name}</p>
              </div>
              <div className="text-right">
                <div className="font-mono text-3xl font-extrabold text-white tabular-nums">
                  {formatCurrency(data.instrument.lastPrice, data.instrument.currency)}
                </div>
                <div
                  className={cn(
                    'font-mono text-sm font-bold',
                    data.instrument.change >= 0 ? 'text-signal-trade' : 'text-signal-notrade',
                  )}
                >
                  {formatSignedChange(data.instrument.change)} ({formatSignedPct(data.instrument.changePct)})
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              {/* Candlestick */}
              <div className="xl:col-span-8 tk-card p-5 space-y-4">
                <h3 className="font-display text-sm font-bold text-white">
                  Intraday Candlestick &amp; 20-EMA
                </h3>
                <CandleChartWidget candles={data.candles} height={320} />

                {caQuery.data && caQuery.data.items.length > 0 && (
                  <div className="border-t border-slate-800 pt-3 text-xs space-y-2">
                    <h4 className="font-semibold text-gold-bright">Corporate Actions History (Non-Destructive Adjustments)</h4>
                    {caQuery.data.items.map((ca) => (
                      <div key={ca.id} className="flex justify-between rounded-lg bg-surface-input px-3 py-2">
                        <span className="text-white font-semibold">{ca.type} ({ca.effectiveDate})</span>
                        <span className="font-mono text-slate-300">
                          {ca.cashDividend ? `Dividend ₹${ca.cashDividend}` : `Ratio ${ca.ratioFactor}x`} · {ca.evidenceSource}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Technicals, Security Master & Fundamentals */}
              <div className="xl:col-span-4 space-y-4">
                <div className="tk-card p-5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-white">Technical Snapshot</h3>
                    {data.technicals.engineVersion && (
                      <span className="font-mono text-[10px] text-gold">{data.technicals.engineVersion}</span>
                    )}
                  </div>
                  <div className="flex justify-between"><span className="text-slate-400">RSI (14 Wilder)</span><strong className="font-mono">{data.technicals.rsi14}</strong></div>
                  <div className="flex justify-between"><span className="text-slate-400">MACD / Signal</span><strong className="font-mono">{data.technicals.macd} / {data.technicals.macdSignal}</strong></div>
                  <div className="flex justify-between"><span className="text-slate-400">EMA 20 / VWAP</span><strong className="font-mono">{data.technicals.ema20} / {data.technicals.vwap ?? '—'}</strong></div>
                  <div className="flex justify-between"><span className="text-slate-400">Support 1 / Resistance 1</span><strong className="font-mono">{data.technicals.support1} / {data.technicals.resistance1}</strong></div>
                  <div className="flex justify-between"><span className="text-slate-400">ATR (14) / ADX (14)</span><strong className="font-mono">{data.technicals.atr14} / {data.technicals.adx14 ?? '—'}</strong></div>
                </div>

                {smQuery.data && (
                  <div className="tk-card p-5 space-y-2 text-xs">
                    <h3 className="font-display text-sm font-bold text-white flex items-center gap-1.5">
                      <Shield className="h-4 w-4 text-gold" /> Contract Specs
                    </h3>
                    <div className="flex justify-between"><span className="text-slate-400">Exchange Ticker</span><strong className="font-mono">{smQuery.data.exchangeSymbol}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-400">Lot Size / Tick Size</span><strong className="font-mono">{smQuery.data.lotSize} / ₹{smQuery.data.tickSize}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-400">Trading Status</span><strong className="font-mono text-signal-trade">{smQuery.data.tradingStatus}</strong></div>
                  </div>
                )}

                <div className="tk-card p-5 space-y-2.5 text-xs">
                  <h3 className="font-display text-sm font-bold text-white mb-1">Fundamentals &amp; Liquidity</h3>
                  <div className="flex justify-between"><span className="text-slate-400">Market Cap</span><strong className="font-mono">₹{data.instrument.marketCapCr.toLocaleString('en-IN')} Cr</strong></div>
                  <div className="flex justify-between"><span className="text-slate-400">P/E Ratio</span><strong className="font-mono">{data.instrument.pe}x</strong></div>
                  <div className="flex justify-between"><span className="text-slate-400">ROE / ROCE</span><strong className="font-mono">{data.instrument.roe}% / {data.instrument.roce}%</strong></div>
                  <div className="flex justify-between"><span className="text-slate-400">Volume</span><strong className="font-mono">{formatIndianVolume(data.instrument.volume)}</strong></div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
