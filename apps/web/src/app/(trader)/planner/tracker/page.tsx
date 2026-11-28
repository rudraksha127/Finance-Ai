'use client';

import React from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ListTodo } from 'lucide-react';
import { toast } from 'sonner';
import type { TradePlanRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { PlannerSubNav } from '@/components/planner/planner-sub-nav';
import { SignalBadge } from '@/components/feedback/signal-badge';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency } from '@/lib/format';

export default function TradePlanTrackerPage() {
  const qc = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['trade-plans'],
    queryFn: () => apiFetch<TradePlanRecord[]>('/trade-planner'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TradePlanRecord['status'] }) =>
      apiFetch(`/trade-planner/${id}/status`, { method: 'PATCH', json: { status } }),
    onSuccess: () => {
      toast.success('Trade plan status updated');
      void qc.invalidateQueries({ queryKey: ['trade-plans'] });
    },
  });

  return (
    <AppShell
      title="Trade Plan Tracker"
      subtitle="Monitor active manual trade plans, validity windows, and invalidation triggers."
      icon={<ListTodo className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <PlannerSubNav />

        {error ? (
          <ErrorState message="Unable to fetch trade plans" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : data.length === 0 ? (
          <EmptyState
            title="No saved trade plans yet"
            description="Create a structured manual plan with entry, stop-loss, and target levels."
            action={
              <Link href="/planner" className="tk-gold-cta rounded-full px-5 py-2 text-xs font-bold">
                Create Trade Plan
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {data.map((plan) => (
              <div key={plan.id} className="tk-card-gold p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg font-bold text-white">{plan.symbol}</span>
                    <SignalBadge decision={plan.decisionAtPlan} direction={plan.direction} size="xs" />
                  </div>
                  <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 font-mono font-bold text-gold-bright">
                    {plan.status}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 rounded-xl bg-surface-input p-3">
                  <div><span className="text-slate-400 block">Entry</span><strong className="font-mono text-white">₹{plan.entryPrice}</strong></div>
                  <div><span className="text-slate-400 block">Stop-Loss</span><strong className="font-mono text-signal-notrade">₹{plan.stopLoss}</strong></div>
                  <div><span className="text-slate-400 block">Target</span><strong className="font-mono text-signal-trade">₹{plan.targetPrice}</strong></div>
                  <div><span className="text-slate-400 block">Qty / R:R</span><strong className="font-mono text-gold">{plan.recommendedQuantity} · 1:{plan.riskRewardRatio}</strong></div>
                </div>

                <p className="text-slate-300"><strong>Invalidation:</strong> {plan.invalidationRule}</p>
                <p className="text-slate-400">Risk Exposure: {formatCurrency(plan.riskAmount, 'INR')}</p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {(['ACTIVE_TRACKING', 'EXECUTED_MANUALLY', 'DISMISSED'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={plan.status === st}
                      onClick={() => statusMutation.mutate({ id: plan.id, status: st })}
                      className="rounded-full border border-slate-700 bg-surface-input px-3 py-1 text-[11px] text-slate-200 hover:border-gold/40 disabled:opacity-40"
                    >
                      Mark {st.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
