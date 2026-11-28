'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { Filter, RotateCcw, Sparkles } from 'lucide-react';
import type { InstrumentSummary } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { MarketsSubNav } from '@/components/markets/markets-sub-nav';
import { Sparkline } from '@/components/charts/market-charts';
import { DataTable } from '@/components/tables/data-table';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function MarketScreenerPage() {
  const [search, setSearch] = useState('');
  const [exchange, setExchange] = useState<'ALL' | 'NSE' | 'GLOBAL'>('ALL');
  const [sector, setSector] = useState('ALL');
  const [maxPe, setMaxPe] = useState<string>('');
  const [minRoe, setMinRoe] = useState<string>('');
  const [maxRsi, setMaxRsi] = useState<string>('');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('RELIANCE');

  const queryParams = new URLSearchParams();
  if (search) queryParams.set('search', search);
  if (exchange !== 'ALL') queryParams.set('exchange', exchange);
  if (sector !== 'ALL') queryParams.set('sector', sector);
  if (maxPe) queryParams.set('maxPe', maxPe);
  if (minRoe) queryParams.set('minRoe', minRoe);
  if (maxRsi) queryParams.set('maxRsi', maxRsi);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['markets', 'screener', queryParams.toString()],
    queryFn: () =>
      apiFetch<{ items: InstrumentSummary[] }>(`/markets/screener?${queryParams.toString()}`),
  });

  const items = data?.items ?? [];
  const selected = useMemo(
    () => items.find((i) => i.symbol === selectedSymbol) ?? items[0] ?? null,
    [items, selectedSymbol],
  );

  const applyPreset = (preset: 'momentum' | 'value' | 'quality' | 'oversold') => {
    setSearch('');
    setSector('ALL');
    if (preset === 'momentum') {
      setExchange('NSE');
      setMaxPe('');
      setMinRoe('15');
      setMaxRsi('70');
    } else if (preset === 'value') {
      setExchange('ALL');
      setMaxPe('25');
      setMinRoe('12');
      setMaxRsi('');
    } else if (preset === 'quality') {
      setExchange('ALL');
      setMaxPe('40');
      setMinRoe('20');
      setMaxRsi('');
    } else {
      setExchange('ALL');
      setMaxPe('');
      setMinRoe('');
      setMaxRsi('40');
    }
  };

  const resetAll = () => {
    setSearch('');
    setExchange('ALL');
    setSector('ALL');
    setMaxPe('');
    setMinRoe('');
    setMaxRsi('');
  };

  const columns: ColumnDef<InstrumentSummary, unknown>[] = [
    {
      accessorKey: 'symbol',
      header: 'Stock',
      cell: ({ row }) => (
        <div>
          <span className="font-bold text-white">{row.original.symbol}</span>
          <span className="block text-[10px] text-slate-400">{row.original.sector}</span>
        </div>
      ),
    },
    {
      accessorKey: 'lastPrice',
      header: 'Price',
      cell: ({ row }) => (
        <span className="font-mono font-semibold text-white">
          {formatCurrency(row.original.lastPrice, row.original.currency)}
        </span>
      ),
    },
    {
      accessorKey: 'changePct',
      header: '1D %',
      cell: ({ row }) => (
        <span
          className={cn(
            'font-mono font-semibold',
            row.original.changePct >= 0 ? 'text-signal-trade' : 'text-signal-notrade',
          )}
        >
          {formatSignedPct(row.original.changePct)}
        </span>
      ),
    },
    {
      accessorKey: 'rsi14',
      header: 'RSI (14)',
      cell: ({ row }) => <span className="font-mono text-slate-200">{row.original.rsi14}</span>,
    },
    {
      accessorKey: 'pe',
      header: 'P/E',
      cell: ({ row }) => <span className="font-mono text-slate-300">{row.original.pe}</span>,
    },
    {
      accessorKey: 'roe',
      header: 'ROE %',
      cell: ({ row }) => <span className="font-mono text-emerald-300">{row.original.roe}%</span>,
    },
    {
      accessorKey: 'marketCapCr',
      header: 'Mkt Cap (Cr)',
      cell: ({ row }) => (
        <span className="font-mono text-slate-300">
          {row.original.marketCapCr.toLocaleString('en-IN')}
        </span>
      ),
    },
  ];

  return (
    <AppShell
      title="Market Screener"
      subtitle="Find high-potential stocks using technical, fundamental and AI-aligned filters."
      icon={<Filter className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <MarketsSubNav />

        {/* Pre-built Quick Screens */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold">Pre-built Screens:</span>
          <button
            type="button"
            onClick={() => applyPreset('momentum')}
            className="rounded-full border border-emerald-500/40 bg-emerald-950/30 px-3 py-1.5 font-semibold text-signal-trade hover:bg-emerald-950/60"
          >
            Strong Momentum
          </button>
          <button
            type="button"
            onClick={() => applyPreset('value')}
            className="rounded-full border border-purple-500/40 bg-purple-950/30 px-3 py-1.5 font-semibold text-purple-300 hover:bg-purple-950/60"
          >
            Undervalued (P/E ≤ 25)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('quality')}
            className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 font-semibold text-gold-bright hover:bg-gold/20"
          >
            Quality Growth (ROE ≥ 20%)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('oversold')}
            className="rounded-full border border-sky-500/40 bg-sky-950/30 px-3 py-1.5 font-semibold text-sky-300 hover:bg-sky-950/60"
          >
            Oversold Watch (RSI ≤ 40)
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Left Filters Panel */}
          <aside className="xl:col-span-3 tk-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-white">Filters</h2>
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 text-xs text-gold hover:underline"
              >
                <RotateCcw className="h-3 w-3" /> Reset All
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-slate-400">Symbol / Name</label>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter symbol..."
                  className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-slate-400">Exchange</label>
                <select
                  value={exchange}
                  onChange={(e) => setExchange(e.target.value as 'ALL' | 'NSE' | 'GLOBAL')}
                  className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 text-white"
                >
                  <option value="ALL">All Markets</option>
                  <option value="NSE">NSE</option>
                  <option value="GLOBAL">Global</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-slate-400">Sector</label>
                <select
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 text-white"
                >
                  <option value="ALL">All Sectors</option>
                  <option value="IT">IT</option>
                  <option value="Banking">Banking</option>
                  <option value="Oil & Gas">Oil &amp; Gas</option>
                  <option value="Auto">Auto</option>
                  <option value="FMCG">FMCG</option>
                  <option value="Metal">Metal</option>
                  <option value="PSU">PSU</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-slate-400">Max P/E</label>
                  <input
                    type="number"
                    value={maxPe}
                    onChange={(e) => setMaxPe(e.target.value)}
                    placeholder="e.g. 40"
                    className="w-full rounded-lg border border-slate-700 bg-surface-input px-2.5 py-2 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Min ROE %</label>
                  <input
                    type="number"
                    value={minRoe}
                    onChange={(e) => setMinRoe(e.target.value)}
                    placeholder="e.g. 15"
                    className="w-full rounded-lg border border-slate-700 bg-surface-input px-2.5 py-2 font-mono text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-slate-400">Max RSI (14)</label>
                <input
                  type="number"
                  value={maxRsi}
                  onChange={(e) => setMaxRsi(e.target.value)}
                  placeholder="e.g. 70"
                  className="w-full rounded-lg border border-slate-700 bg-surface-input px-2.5 py-2 font-mono text-white"
                />
              </div>
            </div>

            <div className="tk-gold-cta rounded-full py-2.5 text-center text-xs font-bold">
              {items.length} Matching Instruments
            </div>
          </aside>

          {/* Center Results Table */}
          <div className="xl:col-span-6 tk-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-white">
                Screener Results ({items.length} stocks)
              </h2>
              <span className="text-xs text-slate-400">Click row for Quick View</span>
            </div>

            {error ? (
              <ErrorState
                message={error instanceof Error ? error.message : 'Screener failed'}
                onRetry={() => void refetch()}
              />
            ) : isLoading ? (
              <SkeletonCard className="h-72" />
            ) : (
              <DataTable
                data={items}
                columns={columns}
                pageSize={10}
                onRowClick={(row) => setSelectedSymbol(row.symbol)}
                selectedPredicate={(row) => row.symbol === selected?.symbol}
              />
            )}
          </div>

          {/* Right Quick View */}
          {selected && (
            <div className="xl:col-span-3 space-y-4">
              <div className="tk-card-gold p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">{selected.symbol}</h3>
                    <p className="text-[11px] text-slate-400">{selected.name}</p>
                  </div>
                  <span className="rounded bg-gold/15 px-2 py-0.5 text-[10px] font-bold text-gold">
                    {selected.exchange}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-extrabold text-white">
                    {formatCurrency(selected.lastPrice, selected.currency)}
                  </span>
                  <span
                    className={cn(
                      'font-mono text-xs font-semibold',
                      selected.changePct >= 0 ? 'text-signal-trade' : 'text-signal-notrade',
                    )}
                  >
                    {formatSignedPct(selected.changePct)}
                  </span>
                </div>
                <Sparkline values={selected.sparkline} positive={selected.changePct >= 0} height={80} />

                <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 text-xs">
                  <div><span className="text-slate-400 block">P/E Ratio</span><strong className="font-mono">{selected.pe}</strong></div>
                  <div><span className="text-slate-400 block">ROE</span><strong className="font-mono">{selected.roe}%</strong></div>
                  <div><span className="text-slate-400 block">ROCE</span><strong className="font-mono">{selected.roce}%</strong></div>
                  <div><span className="text-slate-400 block">RSI (14)</span><strong className="font-mono">{selected.rsi14}</strong></div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link
                    href={`/instruments/${selected.symbol}`}
                    className="rounded-full border border-slate-700 bg-surface-input py-2 text-center text-xs font-semibold text-white hover:border-gold/40"
                  >
                    Overview
                  </Link>
                  <Link
                    href={`/ai/analysis/${selected.symbol}`}
                    className="tk-gold-cta rounded-full py-2 text-center text-xs font-bold"
                  >
                    AI Analysis
                  </Link>
                </div>
              </div>

              <div className="tk-card p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gold-bright">
                  <Sparkles className="h-4 w-4 text-gold" /> AI Screener Insight
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {selected.symbol} scores ROE {selected.roe}% at {selected.pe}x P/E with RSI(14) at {selected.rsi14}. Verify multi-timeframe risk/reward inside AI Analysis before planning an entry.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
