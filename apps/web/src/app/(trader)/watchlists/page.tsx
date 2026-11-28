'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Download, ListChecks, Plus, Settings, Sparkles, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { InstrumentSummary, WatchlistRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { MarketsSubNav } from '@/components/markets/markets-sub-nav';
import { Sparkline } from '@/components/charts/market-charts';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatIndianVolume, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

interface WatchlistListResponse {
  watchlists: WatchlistRecord[];
  quotesBySymbol: Record<string, InstrumentSummary>;
  limits: { maxWatchlists: number; maxTotalSymbols: number; usedWatchlists: number; usedSymbols: number };
}

export default function MyWatchlistsPage() {
  const qc = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('RELIANCE');
  const [newWlName, setNewWlName] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);
  const [addSymInput, setAddSymInput] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['watchlists'],
    queryFn: () => apiFetch<WatchlistListResponse>('/watchlists'),
  });

  const watchlists = data?.watchlists ?? [];
  const activeWl = useMemo(
    () => watchlists.find((w) => w.id === activeId) ?? watchlists[0] ?? null,
    [watchlists, activeId],
  );

  const quotes = data?.quotesBySymbol ?? {};
  const activeInstruments = useMemo(
    () =>
      (activeWl?.symbols ?? [])
        .map((sym) => quotes[sym])
        .filter((x): x is InstrumentSummary => Boolean(x)),
    [activeWl, quotes],
  );

  const inspected = quotes[selectedSymbol] ?? activeInstruments[0] ?? null;

  const createMutation = useMutation({
    mutationFn: (name: string) =>
      apiFetch('/watchlists', {
        method: 'POST',
        json: { name, description: 'Custom trader watchlist', symbols: ['RELIANCE'] },
      }),
    onSuccess: () => {
      toast.success('Watchlist created');
      setNewWlName('');
      setShowNewModal(false);
      void qc.invalidateQueries({ queryKey: ['watchlists'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Failed to create watchlist'),
  });

  const addSymbolMutation = useMutation({
    mutationFn: ({ wlId, symbol }: { wlId: string; symbol: string }) =>
      apiFetch(`/watchlists/${wlId}/symbols`, { method: 'POST', json: { symbol } }),
    onSuccess: () => {
      toast.success('Symbol added to watchlist');
      setAddSymInput('');
      void qc.invalidateQueries({ queryKey: ['watchlists'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Symbol not found in catalog'),
  });

  const removeSymbolMutation = useMutation({
    mutationFn: ({ wlId, symbol }: { wlId: string; symbol: string }) =>
      apiFetch(`/watchlists/${wlId}/symbols/${symbol}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Symbol removed');
      void qc.invalidateQueries({ queryKey: ['watchlists'] });
    },
  });

  const handleExportCsv = () => {
    if (!activeWl) return;
    const rows = ['Symbol,Name,LTP,Change%'];
    for (const inst of activeInstruments) {
      rows.push(`${inst.symbol},"${inst.name}",${inst.lastPrice},${inst.changePct}`);
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeWl.name.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      title="My Watchlists"
      subtitle="Track, organize, and analyze your favourite stocks, indices, and trading setups."
      icon={<ListChecks className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <MarketsSubNav />
          <Link
            href="/watchlists/manage"
            className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold-bright hover:bg-gold/20"
          >
            <Settings className="h-3.5 w-3.5" /> Manage Watchlists
          </Link>
        </div>

        {error ? (
          <ErrorState
            message={error instanceof Error ? error.message : 'Unable to fetch watchlists'}
            onRetry={() => void refetch()}
          />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-72" />
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Left Sidebar Selector */}
            <div className="xl:col-span-3 space-y-4">
              <div className="tk-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-bold text-white">
                    My Watchlists ({watchlists.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowNewModal(true)}
                    aria-label="Create new watchlist"
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold text-[#0B0F17] font-bold hover:brightness-110"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {watchlists.map((wl) => {
                    const active = wl.id === activeWl?.id;
                    return (
                      <button
                        key={wl.id}
                        type="button"
                        onClick={() => setActiveId(wl.id)}
                        className={cn(
                          'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs transition-all',
                          active
                            ? 'tk-sidebar-active text-white font-semibold'
                            : 'text-slate-300 hover:bg-surface-hover',
                        )}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Star className={cn('h-3.5 w-3.5', wl.isPrimary ? 'text-gold fill-gold' : 'text-slate-500')} />
                          <span className="truncate">{wl.name}</span>
                        </span>
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                          {wl.symbols.length}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setShowNewModal(true)}
                  className="w-full rounded-xl border border-dashed border-gold/40 py-2 text-xs font-semibold text-gold hover:bg-gold/10"
                >
                  + Create New Watchlist
                </button>
              </div>

              <div className="tk-card p-4 space-y-2.5">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400">
                  Quick Actions
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <Link
                    href="/alerts"
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-surface-input py-2 hover:border-gold/40"
                  >
                    <Bell className="h-3.5 w-3.5 text-gold" /> Create Alert
                  </Link>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-surface-input py-2 hover:border-gold/40"
                  >
                    <Download className="h-3.5 w-3.5 text-gold" /> Export CSV
                  </button>
                </div>
              </div>
            </div>

            {/* Center Watchlist Table */}
            <div className="xl:col-span-6 tk-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-white">
                    {activeWl?.name} ({activeInstruments.length})
                  </h2>
                  <p className="text-[11px] text-slate-400">{activeWl?.description}</p>
                </div>

                {activeWl && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (addSymInput.trim()) {
                        addSymbolMutation.mutate({ wlId: activeWl.id, symbol: addSymInput.trim() });
                      }
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      value={addSymInput}
                      onChange={(e) => setAddSymInput(e.target.value)}
                      placeholder="Add symbol (e.g. ADANIENT)"
                      className="rounded-lg border border-slate-700 bg-surface-input px-2.5 py-1.5 text-xs text-white w-44"
                    />
                    <button
                      type="submit"
                      className="tk-gold-cta rounded-lg px-3 py-1.5 text-xs font-bold"
                    >
                      Add
                    </button>
                  </form>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-2">#</th>
                      <th className="py-2">Stock</th>
                      <th className="py-2 text-right">LTP</th>
                      <th className="py-2 text-right">Change %</th>
                      <th className="py-2 text-right">Volume</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {activeInstruments.map((inst, idx) => {
                      const pos = inst.changePct >= 0;
                      const isSel = inspected?.symbol === inst.symbol;
                      return (
                        <tr
                          key={inst.symbol}
                          onClick={() => setSelectedSymbol(inst.symbol)}
                          className={cn(
                            'cursor-pointer transition-colors hover:bg-surface-hover',
                            isSel && 'bg-gold/10',
                          )}
                        >
                          <td className="py-2.5 font-mono text-slate-400">{idx + 1}</td>
                          <td className="py-2.5 font-bold text-white">{inst.symbol}</td>
                          <td className="py-2.5 text-right font-mono text-white">
                            {formatCurrency(inst.lastPrice, inst.currency)}
                          </td>
                          <td className={cn('py-2.5 text-right font-mono font-semibold', pos ? 'text-signal-trade' : 'text-signal-notrade')}>
                            {formatSignedPct(inst.changePct)}
                          </td>
                          <td className="py-2.5 text-right font-mono text-slate-300">
                            {formatIndianVolume(inst.volume)}
                          </td>
                          <td className="py-2.5 text-right">
                            {activeWl && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeSymbolMutation.mutate({ wlId: activeWl.id, symbol: inst.symbol });
                                }}
                                aria-label={`Remove ${inst.symbol}`}
                                className="rounded p-1 text-slate-400 hover:text-signal-notrade"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Inspector */}
            {inspected && (
              <div className="xl:col-span-3 space-y-4">
                <div className="tk-card-gold p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">{inspected.symbol}</h3>
                      <p className="text-[11px] text-slate-400">{inspected.name}</p>
                    </div>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                      {inspected.exchange}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-extrabold text-white">
                      {formatCurrency(inspected.lastPrice, inspected.currency)}
                    </span>
                    <span className={cn('font-mono text-xs font-bold', inspected.changePct >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                      {formatSignedPct(inspected.changePct)}
                    </span>
                  </div>

                  <Sparkline values={inspected.sparkline} positive={inspected.changePct >= 0} height={95} />

                  <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 text-xs">
                    <div><span className="text-slate-400 block">Mkt Cap</span><strong className="font-mono">₹{inspected.marketCapCr.toLocaleString('en-IN')} Cr</strong></div>
                    <div><span className="text-slate-400 block">P/E Ratio</span><strong className="font-mono">{inspected.pe}</strong></div>
                    <div><span className="text-slate-400 block">ROE</span><strong className="font-mono">{inspected.roe}%</strong></div>
                    <div><span className="text-slate-400 block">Div. Yield</span><strong className="font-mono">{inspected.dividendYield}%</strong></div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <Link
                      href={`/instruments/${inspected.symbol}`}
                      className="rounded-full border border-slate-700 bg-surface-input py-2 text-center text-xs font-semibold text-white hover:border-gold/40"
                    >
                      Chart &amp; Detail
                    </Link>
                    <Link
                      href={`/ai/analysis/${inspected.symbol}`}
                      className="tk-gold-cta rounded-full py-2 text-center text-xs font-bold"
                    >
                      AI Setup
                    </Link>
                  </div>
                </div>

                <div className="tk-card p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-gold-bright">
                    <Sparkles className="h-4 w-4 text-gold" /> AI Watchlist Insight
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {inspected.symbol} trades with RSI(14) at {inspected.rsi14} in {inspected.sector}. Click AI Setup to view TRADE / WAIT / NO TRADE levels.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Create Watchlist Modal */}
        {showNewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="tk-card-gold w-full max-w-md p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-white">Create New Watchlist</h3>
              <input
                autoFocus
                value={newWlName}
                onChange={(e) => setNewWlName(e.target.value)}
                placeholder="e.g. Breakout Candidates"
                className="w-full rounded-xl border border-slate-700 bg-surface-input px-3.5 py-2.5 text-sm text-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="rounded-full border border-slate-700 px-4 py-2 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (newWlName.trim().length >= 2) createMutation.mutate(newWlName.trim());
                  }}
                  className="tk-gold-cta rounded-full px-5 py-2 text-xs font-bold"
                >
                  Create Watchlist
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
