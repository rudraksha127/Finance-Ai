'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, ArrowRight, Plus } from 'lucide-react';
import { toast } from 'sonner';
import type { PositionRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { PortfolioSubNav } from '@/components/portfolio/portfolio-sub-nav';
import { SignalBadge } from '@/components/feedback/signal-badge';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency, formatSignedPct } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function PositionsDashboardPage() {
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [symbol, setSymbol] = useState('INFY');
  const [quantity, setQuantity] = useState(50);
  const [avgEntryPrice, setAvgEntryPrice] = useState(1560);
  const [stopLoss, setStopLoss] = useState(1535);
  const [targetPrice, setTargetPrice] = useState(1615);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['portfolio', 'positions'],
    queryFn: () => apiFetch<PositionRecord[]>('/portfolio/positions'),
  });

  const addMutation = useMutation({
    mutationFn: () =>
      apiFetch('/portfolio/positions', {
        method: 'POST',
        json: { symbol, side: 'LONG', quantity, avgEntryPrice, stopLoss, targetPrice },
      }),
    onSuccess: () => {
      toast.success('Manual position recorded for AI risk monitoring.');
      setShowAdd(false);
      void qc.invalidateQueries({ queryKey: ['portfolio'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Unable to add position'),
  });

  return (
    <AppShell
      title="Positions Dashboard"
      subtitle="Live synced and manually recorded positions with AI trailing-stop monitor."
      icon={<Activity className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PortfolioSubNav />
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="tk-gold-cta inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" /> Record Manual Position
          </button>
        </div>

        {showAdd && (
          <div className="tk-card-gold p-5 space-y-3 text-xs">
            <h2 className="font-display text-sm font-bold text-gold-bright">Log Manual Broker Position (Tracking Only)</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div><label className="text-slate-400 block mb-1">Symbol</label><input value={symbol} onChange={(e) => setSymbol(e.target.value.toUpperCase())} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
              <div><label className="text-slate-400 block mb-1">Qty</label><input type="number" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
              <div><label className="text-slate-400 block mb-1">Avg Entry (₹)</label><input type="number" value={avgEntryPrice} onChange={(e) => setAvgEntryPrice(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
              <div><label className="text-slate-400 block mb-1">Stop-Loss (₹)</label><input type="number" value={stopLoss} onChange={(e) => setStopLoss(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
              <div><label className="text-slate-400 block mb-1">Target (₹)</label><input type="number" value={targetPrice} onChange={(e) => setTargetPrice(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
            </div>
            <button type="button" onClick={() => addMutation.mutate()} className="tk-gold-cta rounded-full px-5 py-2 font-bold">
              Save Position
            </button>
          </div>
        )}

        {error ? (
          <ErrorState message="Unable to fetch positions" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="tk-card p-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Symbol</th>
                  <th className="py-2">Side</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Avg Entry</th>
                  <th className="py-2 text-right">Current</th>
                  <th className="py-2 text-right">Stop-Loss</th>
                  <th className="py-2 text-right">Target</th>
                  <th className="py-2 text-right">Unrealized P&amp;L</th>
                  <th className="py-2">AI Monitor</th>
                  <th className="py-2 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.map((pos) => (
                  <tr key={pos.id} className="hover:bg-surface-hover/50">
                    <td className="py-3 font-bold text-white">{pos.symbol}</td>
                    <td className="py-3 font-mono text-emerald-300">{pos.side}</td>
                    <td className="py-3 text-right font-mono">{pos.quantity}</td>
                    <td className="py-3 text-right font-mono">₹{pos.avgEntryPrice}</td>
                    <td className="py-3 text-right font-mono font-bold text-white">₹{pos.currentPrice}</td>
                    <td className="py-3 text-right font-mono text-signal-notrade">₹{pos.stopLoss}</td>
                    <td className="py-3 text-right font-mono text-signal-trade">₹{pos.targetPrice}</td>
                    <td className={cn('py-3 text-right font-mono font-bold', pos.unrealizedPnl >= 0 ? 'text-signal-trade' : 'text-signal-notrade')}>
                      {formatCurrency(pos.unrealizedPnl, 'INR', { signed: true })} ({formatSignedPct(pos.unrealizedPnlPct)})
                    </td>
                    <td className="py-3"><SignalBadge decision={pos.aiMonitorStatus} size="xs" /></td>
                    <td className="py-3 text-right">
                      <Link href={`/portfolio/positions/${pos.id}`} className="inline-flex items-center gap-1 text-gold hover:underline">
                        Inspect <ArrowRight className="h-3 w-3" />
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
