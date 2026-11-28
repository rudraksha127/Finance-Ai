'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Copy, Download, Settings, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { InstrumentSummary, WatchlistRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { MarketsSubNav } from '@/components/markets/markets-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

interface WatchlistListResponse {
  watchlists: WatchlistRecord[];
  quotesBySymbol: Record<string, InstrumentSummary>;
  limits: { maxWatchlists: number; maxTotalSymbols: number; usedWatchlists: number; usedSymbols: number };
}

export default function ManageWatchlistsPage() {
  const qc = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedSymbols, setSelectedSymbols] = useState<string[]>([]);
  const [addInput, setAddInput] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['watchlists'],
    queryFn: () => apiFetch<WatchlistListResponse>('/watchlists'),
  });

  const watchlists = data?.watchlists ?? [];
  const active = useMemo(
    () => watchlists.find((w) => w.id === activeId) ?? watchlists[0] ?? null,
    [watchlists, activeId],
  );
  const quotes = data?.quotesBySymbol ?? {};

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) =>
      apiFetch(`/watchlists/${id}`, { method: 'PATCH', json: body }),
    onSuccess: () => {
      toast.success('Watchlist updated');
      void qc.invalidateQueries({ queryKey: ['watchlists'] });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: (wl: WatchlistRecord) =>
      apiFetch('/watchlists', {
        method: 'POST',
        json: {
          name: `${wl.name} Copy`.slice(0, 40),
          description: wl.description,
          symbols: wl.symbols,
          tags: wl.tags,
        },
      }),
    onSuccess: () => {
      toast.success('Watchlist duplicated');
      void qc.invalidateQueries({ queryKey: ['watchlists'] });
    },
  });

  const deleteWlMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/watchlists/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Watchlist deleted');
      setActiveId(null);
      void qc.invalidateQueries({ queryKey: ['watchlists'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Cannot delete primary watchlist'),
  });

  const toggleRule = (ruleId: string) => {
    if (!active) return;
    const nextRules = active.rules.map((r) =>
      r.id === ruleId ? { ...r, enabled: !r.enabled } : r,
    );
    updateMutation.mutate({ id: active.id, body: { rules: nextRules } });
  };

  const handleBulkRemove = () => {
    if (!active || selectedSymbols.length === 0) return;
    const remaining = active.symbols.filter((s) => !selectedSymbols.includes(s));
    updateMutation.mutate({ id: active.id, body: { symbols: remaining } });
    setSelectedSymbols([]);
  };

  return (
    <AppShell
      title="Manage Watchlists"
      subtitle="Create, organize, edit, share, and automate your watchlists in one place."
      icon={<Settings className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <MarketsSubNav />
          <Link
            href="/watchlists"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-surface px-4 py-2 text-xs font-semibold text-slate-200 hover:border-gold/40"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Watchlists
          </Link>
        </div>

        {error ? (
          <ErrorState message="Unable to load watchlist manager" onRetry={() => void refetch()} />
        ) : isLoading || !data || !active ? (
          <SkeletonCard className="h-72" />
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Left Watchlist Selector + Storage Limits */}
            <div className="xl:col-span-3 space-y-4">
              <div className="tk-card p-4 space-y-2">
                <h2 className="font-display text-sm font-bold text-white mb-2">
                  Your Watchlists ({watchlists.length})
                </h2>
                {watchlists.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      setActiveId(w.id);
                      setSelectedSymbols([]);
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs',
                      w.id === active.id
                        ? 'tk-sidebar-active text-white font-semibold'
                        : 'text-slate-300 hover:bg-surface-hover',
                    )}
                  >
                    <span className="truncate">{w.name}</span>
                    <span className="font-mono text-slate-400">{w.symbols.length}</span>
                  </button>
                ))}
              </div>

              <div className="tk-card p-4 space-y-3 text-xs">
                <h3 className="font-display text-sm font-bold text-white">Storage &amp; Limits</h3>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">Watchlists Used</span>
                    <span className="font-mono font-bold text-white">
                      {data.limits.usedWatchlists} / {data.limits.maxWatchlists}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-signal-trade"
                      style={{ width: `${(data.limits.usedWatchlists / data.limits.maxWatchlists) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">Total Stocks</span>
                    <span className="font-mono font-bold text-white">
                      {data.limits.usedSymbols} / {data.limits.maxTotalSymbols}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gold"
                      style={{ width: `${Math.min(100, (data.limits.usedSymbols / data.limits.maxTotalSymbols) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => duplicateMutation.mutate(active)}
                    className="flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-surface-input py-2 hover:border-gold/40"
                  >
                    <Copy className="h-3.5 w-3.5 text-gold" /> Duplicate
                  </button>
                  <button
                    type="button"
                    disabled={active.isPrimary}
                    onClick={() => deleteWlMutation.mutate(active.id)}
                    className="flex items-center justify-center gap-1 rounded-lg border border-red-500/40 bg-red-950/30 py-2 text-signal-notrade disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>

            {/* Center Symbols & Bulk Actions */}
            <div className="xl:col-span-6 tk-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h2 className="font-display text-base font-bold text-white">
                    Managing: {active.name}
                  </h2>
                  <p className="text-xs text-slate-400">{active.description}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {active.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-gold/35 bg-gold/10 px-2.5 py-0.5 text-[11px] font-semibold text-gold-bright"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = addInput.trim().toUpperCase();
                  if (!clean) return;
                  if (active.symbols.includes(clean)) return;
                  updateMutation.mutate({ id: active.id, body: { symbols: [...active.symbols, clean] } });
                  setAddInput('');
                }}
                className="flex gap-2"
              >
                <input
                  value={addInput}
                  onChange={(e) => setAddInput(e.target.value)}
                  placeholder="Add stock symbol (e.g. ADANIENT, SBIN)..."
                  className="flex-1 rounded-xl border border-slate-700 bg-surface-input px-3 py-2 text-xs text-white"
                />
                <button type="submit" className="tk-gold-cta rounded-xl px-4 py-2 text-xs font-bold">
                  Add
                </button>
              </form>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-2 w-8">Sel</th>
                      <th className="py-2">Stock</th>
                      <th className="py-2 text-right">LTP</th>
                      <th className="py-2 text-right">Change %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {active.symbols.map((sym) => {
                      const q = quotes[sym];
                      const checked = selectedSymbols.includes(sym);
                      return (
                        <tr key={sym}>
                          <td className="py-2">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setSelectedSymbols((prev) =>
                                  e.target.checked ? [...prev, sym] : prev.filter((s) => s !== sym),
                                )
                              }
                            />
                          </td>
                          <td className="py-2 font-bold text-white">{sym}</td>
                          <td className="py-2 text-right font-mono text-slate-200">
                            {q ? formatCurrency(q.lastPrice, q.currency) : '—'}
                          </td>
                          <td className={cn('py-2 text-right font-mono font-semibold', (q?.changePct ?? 0) >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                            {q ? formatSignedPct(q.changePct) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs">
                <span className="text-slate-400">Bulk Actions (Selected: {selectedSymbols.length})</span>
                <button
                  type="button"
                  disabled={selectedSymbols.length === 0}
                  onClick={handleBulkRemove}
                  className="rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-1.5 font-semibold text-signal-notrade disabled:opacity-40"
                >
                  Remove Selected
                </button>
              </div>
            </div>

            {/* Right Rules & Export */}
            <div className="xl:col-span-3 space-y-4">
              <div className="tk-card p-5 space-y-3">
                <h3 className="font-display text-sm font-bold text-white">Watchlist Rules &amp; Alerts</h3>
                {active.rules.length === 0 ? (
                  <p className="text-xs text-slate-400">No rules attached to this watchlist yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {active.rules.map((rule) => (
                      <label
                        key={rule.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-surface-input p-3 text-xs cursor-pointer"
                      >
                        <span className="text-slate-200">{rule.label}</span>
                        <input
                          type="checkbox"
                          checked={rule.enabled}
                          onChange={() => toggleRule(rule.id)}
                          className="h-4 w-4 accent-amber-400"
                        />
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="tk-card p-5 space-y-3 text-xs">
                <h3 className="font-display text-sm font-bold text-white">Sharing &amp; Export</h3>
                <div className="rounded-xl border border-slate-800 bg-surface-input px-3 py-2 text-slate-300">
                  Visibility: <strong className="text-gold">{active.sharingMode}</strong>
                </div>
                <Link
                  href="/watchlists"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-surface-input py-2 font-semibold text-white hover:border-gold/40"
                >
                  <Download className="h-3.5 w-3.5 text-gold" /> View Live Table
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
