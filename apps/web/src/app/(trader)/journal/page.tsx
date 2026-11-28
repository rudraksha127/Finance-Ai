'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, BookOpen, Plus } from 'lucide-react';
import { toast } from 'sonner';
import type { JournalEntryRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { JournalSubNav } from '@/components/journal/journal-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function TradeJournalPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [symbol, setSymbol] = useState('RELIANCE');
  const [strategyName, setStrategyName] = useState('MPFM Trend & Volume Breakout');
  const [entryPrice, setEntryPrice] = useState(2505);
  const [exitPrice, setExitPrice] = useState(2555);
  const [quantity, setQuantity] = useState(50);
  const [entryReason, setEntryReason] = useState('Breakout above 20-EMA with volume expansion.');
  const [exitReason, setExitReason] = useState('Reached planned 2R resistance target.');
  const [followedPlan, setFollowedPlan] = useState(true);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['journal'],
    queryFn: () => apiFetch<JournalEntryRecord[]>('/journal'),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch('/journal', {
        method: 'POST',
        json: {
          symbol,
          direction: 'BULLISH',
          strategyName,
          entryPrice,
          exitPrice,
          quantity,
          entryReason,
          exitReason,
          mistakeTags: followedPlan ? [] : ['Improvised Exit'],
          followedPlan,
          tradeDate: new Date().toISOString().slice(0, 10),
        },
      }),
    onSuccess: () => {
      toast.success('Trade recorded in journal with AI review!');
      setShowForm(false);
      void qc.invalidateQueries({ queryKey: ['journal'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Unable to save journal entry'),
  });

  return (
    <AppShell
      title="Trade Journal"
      subtitle="Log executed manual trades, thesis discipline, and AI-assisted post-trade reviews."
      icon={<BookOpen className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <JournalSubNav />
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="tk-gold-cta inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold"
          >
            <Plus className="h-4 w-4" /> Record New Trade
          </button>
        </div>

        {showForm && (
          <div className="tk-card-gold p-5 space-y-4 text-xs">
            <h2 className="font-display text-sm font-bold text-gold-bright">Log Completed Trade</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div><label className="text-slate-400 block mb-1">Symbol</label><input value={symbol} onChange={(e) => setSymbol(e.target.value.toUpperCase())} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
              <div><label className="text-slate-400 block mb-1">Entry (₹)</label><input type="number" value={entryPrice} onChange={(e) => setEntryPrice(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
              <div><label className="text-slate-400 block mb-1">Exit (₹)</label><input type="number" value={exitPrice} onChange={(e) => setExitPrice(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
              <div><label className="text-slate-400 block mb-1">Quantity</label><input type="number" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
              <div><label className="text-slate-400 block mb-1">Strategy</label><input value={strategyName} onChange={(e) => setStrategyName(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 text-white" /></div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div><label className="text-slate-400 block mb-1">Entry Thesis</label><input value={entryReason} onChange={(e) => setEntryReason(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 text-white" /></div>
              <div><label className="text-slate-400 block mb-1">Exit Reason</label><input value={exitReason} onChange={(e) => setExitReason(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 text-white" /></div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-slate-200">
              <input type="checkbox" checked={followedPlan} onChange={(e) => setFollowedPlan(e.target.checked)} className="accent-amber-400" />
              <span>Strictly followed pre-trade plan &amp; stop-loss rules</span>
            </label>
            <button type="button" onClick={() => createMutation.mutate()} className="tk-gold-cta rounded-full px-6 py-2 font-bold">
              Save Trade Record
            </button>
          </div>
        )}

        {error ? (
          <ErrorState message="Unable to load journal" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="tk-card p-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Symbol</th>
                  <th className="py-2">Strategy</th>
                  <th className="py-2 text-right">Entry</th>
                  <th className="py-2 text-right">Exit</th>
                  <th className="py-2 text-right">P&amp;L</th>
                  <th className="py-2">Outcome</th>
                  <th className="py-2">Discipline</th>
                  <th className="py-2 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.map((entry) => (
                  <tr key={entry.id} className="hover:bg-surface-hover/50">
                    <td className="py-3 font-bold text-white">{entry.symbol}</td>
                    <td className="py-3 text-slate-300">{entry.strategyName}</td>
                    <td className="py-3 text-right font-mono">₹{entry.entryPrice}</td>
                    <td className="py-3 text-right font-mono">₹{entry.exitPrice}</td>
                    <td className={cn('py-3 text-right font-mono font-bold', entry.pnl >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                      {formatCurrency(entry.pnl, 'INR', { signed: true })} ({formatSignedPct(entry.pnlPct)})
                    </td>
                    <td className="py-3">
                      <span className={cn('rounded-full px-2.5 py-0.5 text-[10px] font-bold', entry.outcome === 'WIN' ? 'bg-[#0C2A1F] text-signal-trade' : 'bg-[#2D1217] text-signal-notrade')}>
                        {entry.outcome}
                      </span>
                    </td>
                    <td className="py-3">{entry.followedPlan ? 'Followed Plan' : 'Deviated'}</td>
                    <td className="py-3 text-right">
                      <Link href={`/journal/${entry.id}`} className="inline-flex items-center gap-1 text-gold hover:underline">
                        Open <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
