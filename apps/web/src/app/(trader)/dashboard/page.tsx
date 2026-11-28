'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Briefcase,
  Eye,
  EyeOff,
  Search,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import type {
  AiOpportunity,
  ApiMeta,
  CandleBar,
  IndexQuote,
} from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { CandlestickChart, Sparkline } from '@/components/charts/market-charts';
import { SignalBadge } from '@/components/feedback/signal-badge';
import { ProvenanceBanner } from '@/components/feedback/provenance-banner';
import { ErrorState, MotionFadeIn, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatNumber, formatSignedChange, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

interface DashboardSummaryResponse {
  meta: ApiMeta;
  marketStatus: string;
  exchangeCalendars?: Array<{ exchange: string; phase: string; sessionWindowLocal: string }>;
  indianIndices: IndexQuote[];
  breadth: {
    advances: number;
    declines: number;
    unchanged: number;
    advancePct: number;
    declinePct: number;
  };
  niftyCandles: CandleBar[];
  scannerSummary: {
    scannedInstruments: number;
    tradeCount: number;
    waitCount: number;
    noTradeCount: number;
  };
  topOpportunities: AiOpportunity[];
  portfolioSummary: {
    totalValue: number;
    investedAmount: number;
    dayPnl: number;
    dayPnlPct: number;
    overallPnl: number;
    overallPnlPct: number;
  };
  unreadNotificationsCount: number;
  aiMarketInsight: string;
}

export default function MainDashboardPage() {
  const { user } = useAuth();
  const [chartRange, setChartRange] = useState<'1D' | '5D' | '1M' | '3M' | '6M' | '1Y'>('1D');
  const [hidePortfolioValues, setHidePortfolioValues] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => apiFetch<DashboardSummaryResponse>('/dashboard/summary'),
  });

  const firstName = user?.fullName?.split(' ')[0] || 'Rudraksh';
  const nifty = data?.indianIndices[0];

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Greeting Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Good Morning, {firstName} 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Here&apos;s your market overview and AI trading insights for today.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {data?.exchangeCalendars?.map((cal) => (
              <span
                key={cal.exchange}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-surface px-2.5 py-1 font-mono text-[10px] text-slate-300"
              >
                <strong className="text-white">{cal.exchange}</strong>
                <span className={cal.phase === 'OPEN' ? 'text-signal-trade' : 'text-gold'}>
                  {cal.phase}
                </span>
              </span>
            ))}
            <ProvenanceBanner provenance={data?.meta.provenance} compact />
          </div>
        </div>

        {error ? (
          <ErrorState
            message={error instanceof Error ? error.message : 'Could not fetch dashboard intelligence.'}
            onRetry={() => void refetch()}
          />
        ) : isLoading || !data ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <>
            {/* Row 1: 4 Indian Index Cards + Market Overview Link */}
            <MotionFadeIn className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {data.indianIndices.map((idx) => {
                const pos = idx.change >= 0;
                return (
                  <Link
                    key={idx.symbol}
                    href="/markets/indices-sectors"
                    className="tk-card flex items-center justify-between gap-3 p-3.5 hover:border-gold/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-300 truncate">{idx.name}</div>
                      <div className="mt-0.5 font-mono text-lg font-bold text-white tabular-nums">
                        {formatNumber(idx.last, 'INR')}
                      </div>
                      <div
                        className={cn(
                          'text-[11px] font-mono font-semibold tabular-nums',
                          pos ? 'text-signal-trade' : 'text-signal-notrade',
                        )}
                      >
                        {pos ? '▲' : '▼'} {formatSignedChange(idx.change)} ({formatSignedPct(idx.changePct)})
                      </div>
                    </div>
                    <div className="w-20 shrink-0">
                      <Sparkline values={idx.sparkline} positive={pos} height={36} />
                    </div>
                  </Link>
                );
              })}

              <Link
                href="/markets/overview"
                className="tk-card-gold flex items-center justify-center gap-2 p-3.5 text-sm font-semibold text-gold-bright hover:bg-gold/10 transition-colors"
              >
                <Activity className="h-4 w-4 text-gold" />
                <span>Market Overview</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </MotionFadeIn>

            {/* Row 2: AI Opportunity Scanner + NIFTY 50 Candlestick + Top Opportunities */}
            <MotionFadeIn delay={0.05} className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              {/* Left: AI Scanner Card */}
              <div className="xl:col-span-4 tk-card-gold flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center gap-2 font-display text-base font-bold text-gold-bright">
                    <Sparkles className="h-5 w-5 text-gold" />
                    <span>AI Opportunity Scanner</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                    MPFM engine is scanning {data.scannerSummary.scannedInstruments.toLocaleString('en-IN')}+ stocks for structured, risk-defined setups.
                  </p>

                  <div className="mt-5 grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-[#1AD079]/35 bg-[#0C2A1F]/80 p-3 text-center">
                      <div className="font-mono text-2xl font-extrabold text-[#1AD079]">
                        {data.scannerSummary.tradeCount}
                      </div>
                      <div className="mt-0.5 text-[11px] font-semibold text-emerald-200">TRADE Setups</div>
                    </div>
                    <div className="rounded-xl border border-[#F4B840]/35 bg-[#2A210D]/80 p-3 text-center">
                      <div className="font-mono text-2xl font-extrabold text-[#F4B840]">
                        {data.scannerSummary.waitCount}
                      </div>
                      <div className="mt-0.5 text-[11px] font-semibold text-amber-200">WAIT</div>
                    </div>
                    <div className="rounded-xl border border-[#F87171]/35 bg-[#2D1217]/80 p-3 text-center">
                      <div className="font-mono text-2xl font-extrabold text-[#F87171]">
                        {data.scannerSummary.noTradeCount}
                      </div>
                      <div className="mt-0.5 text-[11px] font-semibold text-red-200">NO TRADE</div>
                    </div>
                  </div>
                </div>

                <Link
                  href="/ai/scanner"
                  className="tk-gold-cta mt-5 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold"
                >
                  <span>View Opportunities</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Center: NIFTY 50 Candlestick */}
              <div className="xl:col-span-5 tk-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-white">NIFTY 50</span>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">NSE</span>
                    </div>
                    {nifty && (
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="font-mono text-xl font-bold text-white tabular-nums">
                          {formatNumber(nifty.last, 'INR')}
                        </span>
                        <span className="font-mono text-xs font-semibold text-signal-trade tabular-nums">
                          ▲ {formatSignedChange(nifty.change)} ({formatSignedPct(nifty.changePct)})
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-surface-input p-1">
                    {(['1D', '5D', '1M', '3M', '6M', '1Y'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setChartRange(r)}
                        className={cn(
                          'rounded px-2 py-0.5 text-[11px] font-semibold transition-colors',
                          chartRange === r ? 'bg-gold text-[#0B0F17]' : 'text-slate-400 hover:text-white',
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                <CandlestickChart candles={data.niftyCandles} height={240} />
              </div>

              {/* Right: Top Opportunities (AI) */}
              <div className="xl:col-span-3 tk-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-display text-sm font-bold text-white flex items-center gap-1.5">
                      <Target className="h-4 w-4 text-gold" /> Top Opportunities (AI)
                    </h2>
                    <Link href="/ai/opportunities" className="text-xs font-semibold text-gold hover:underline">
                      View All →
                    </Link>
                  </div>

                  <div className="space-y-2.5">
                    {data.topOpportunities.map((opp) => {
                      const pos = opp.changePct >= 0;
                      return (
                        <Link
                          key={opp.id}
                          href={`/ai/opportunities/${opp.id}`}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-surface-input/70 px-3 py-2.5 hover:border-gold/40 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{opp.symbol}</div>
                            <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
                              <span className="text-slate-300">
                                {formatCurrency(opp.lastPrice, 'INR')}
                              </span>
                              <span className={pos ? 'text-signal-trade' : 'text-signal-notrade'}>
                                {formatSignedPct(opp.changePct)}
                              </span>
                            </div>
                          </div>
                          <SignalBadge decision={opp.decision} direction={opp.direction} size="xs" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </MotionFadeIn>

            {/* Row 3: Portfolio + Today's Signals + Breadth + Quick Actions */}
            <MotionFadeIn delay={0.1} className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {/* Portfolio */}
              <div className="tk-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Link href="/portfolio" className="flex items-center gap-2 font-display text-sm font-bold text-white hover:text-gold">
                    <Briefcase className="h-4 w-4 text-gold" /> Your Portfolio
                  </Link>
                  <button
                    type="button"
                    onClick={() => setHidePortfolioValues((v) => !v)}
                    aria-label={hidePortfolioValues ? 'Show portfolio values' : 'Hide portfolio values'}
                    className="text-slate-400 hover:text-white"
                  >
                    {hidePortfolioValues ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Total Value</div>
                  <div className="font-mono text-2xl font-extrabold text-white tabular-nums">
                    {hidePortfolioValues
                      ? '₹ ••,••,•••'
                      : formatCurrency(data.portfolioSummary.totalValue, 'INR', { decimals: 0 })}
                  </div>
                  <div className="font-mono text-xs font-semibold text-signal-trade tabular-nums">
                    ▲ {formatSignedPct(data.portfolioSummary.dayPnlPct)} (
                    {hidePortfolioValues
                      ? '••••'
                      : formatCurrency(data.portfolioSummary.dayPnl, 'INR', { decimals: 0, signed: true })}
                    )
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 border-t border-slate-800 pt-2.5 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">Invested</span>
                    <span className="font-mono text-slate-200 font-semibold">
                      {hidePortfolioValues
                        ? '••••'
                        : formatCurrency(data.portfolioSummary.investedAmount, 'INR', { decimals: 0 })}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Today P&amp;L</span>
                    <span className="font-mono text-signal-trade font-semibold">
                      {hidePortfolioValues
                        ? '••••'
                        : formatCurrency(data.portfolioSummary.dayPnl, 'INR', { decimals: 0, signed: true })}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Overall</span>
                    <span className="font-mono text-signal-trade font-semibold">
                      {formatSignedPct(data.portfolioSummary.overallPnlPct, 1)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Today's Signals */}
              <div className="tk-card p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-bold text-white flex items-center gap-2">
                    <Zap className="h-4 w-4 text-gold" /> Today&apos;s Trade Signals
                  </h2>
                  <Link href="/ai/opportunities" className="text-xs text-gold hover:underline">
                    View All →
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-2.5 my-3">
                  <div className="rounded-xl border border-[#1AD079]/35 bg-[#0C2A1F]/70 py-3 text-center">
                    <div className="font-mono text-2xl font-bold text-[#1AD079]">
                      {data.scannerSummary.tradeCount}
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-200">TRADE</div>
                  </div>
                  <div className="rounded-xl border border-[#F4B840]/35 bg-[#2A210D]/70 py-3 text-center">
                    <div className="font-mono text-2xl font-bold text-[#F4B840]">
                      {data.scannerSummary.waitCount}
                    </div>
                    <div className="text-[11px] font-semibold text-amber-200">WAIT</div>
                  </div>
                  <div className="rounded-xl border border-[#F87171]/35 bg-[#2D1217]/70 py-3 text-center">
                    <div className="font-mono text-2xl font-bold text-[#F87171]">
                      {data.scannerSummary.noTradeCount}
                    </div>
                    <div className="text-[11px] font-semibold text-red-200">NO TRADE</div>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Manual confirmation required before broker order placement.
                </p>
              </div>

              {/* Market Breadth */}
              <Link href="/markets/breadth" className="tk-card p-5 flex flex-col justify-between hover:border-gold/40 transition-colors">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-bold text-white">Market Breadth (NSE)</h2>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </div>
                <div className="space-y-2.5 my-2 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-300">Advances</span>
                      <span className="font-mono font-semibold text-white">
                        {data.breadth.advances.toLocaleString('en-IN')} ({data.breadth.advancePct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-signal-trade rounded-full" style={{ width: `${data.breadth.advancePct}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-300">Declines</span>
                      <span className="font-mono font-semibold text-white">
                        {data.breadth.declines.toLocaleString('en-IN')} ({data.breadth.declinePct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-signal-notrade rounded-full" style={{ width: `${data.breadth.declinePct}%` }} />
                    </div>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Unchanged</span>
                    <span className="font-mono">{data.breadth.unchanged}</span>
                  </div>
                </div>
              </Link>

              {/* Quick Actions */}
              <div className="tk-card p-5 space-y-3">
                <h2 className="font-display text-sm font-bold text-white flex items-center gap-2">
                  <Zap className="h-4 w-4 text-gold" /> Quick Actions
                </h2>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <Link
                    href="/ai/scanner"
                    className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-surface-input p-3 hover:border-gold/45 hover:text-gold-bright transition-colors"
                  >
                    <Search className="h-4 w-4 text-gold" />
                    <span>Scan Setups</span>
                  </Link>
                  <Link
                    href="/planner"
                    className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-surface-input p-3 hover:border-gold/45 hover:text-gold-bright transition-colors"
                  >
                    <Target className="h-4 w-4 text-gold" />
                    <span>Plan a Trade</span>
                  </Link>
                  <Link
                    href="/watchlists"
                    className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-surface-input p-3 hover:border-gold/45 hover:text-gold-bright transition-colors"
                  >
                    <Activity className="h-4 w-4 text-gold" />
                    <span>Watchlists</span>
                  </Link>
                  <Link
                    href="/journal"
                    className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-surface-input p-3 hover:border-gold/45 hover:text-gold-bright transition-colors"
                  >
                    <BookOpen className="h-4 w-4 text-gold" />
                    <span>Record Trade</span>
                  </Link>
                </div>
              </div>
            </MotionFadeIn>

            {/* Footer AI Market Insight Strip */}
            <div className="tk-card-gold flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
              <div className="flex items-center gap-3 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 font-display font-bold text-gold-bright shrink-0">
                  <Sparkles className="h-4 w-4 text-gold" /> AI Market Insight
                </span>
                <span className="text-slate-600 hidden sm:inline">|</span>
                <span className="text-slate-200">{data.aiMarketInsight}</span>
              </div>
              <Link
                href="/ai/analysis/RELIANCE"
                className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/10 px-4 py-1.5 text-xs font-semibold text-gold-bright hover:bg-gold/20 transition-colors"
              >
                <span>View Detailed Analysis</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
