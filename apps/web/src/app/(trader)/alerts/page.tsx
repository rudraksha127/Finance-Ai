'use client';

import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BellRing, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { AlertRuleRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { NotificationsSubNav } from '@/components/notifications/notifications-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

export default function AlertManagementPage() {
  const qc = useQueryClient();
  const [symbol, setSymbol] = useState('RELIANCE');
  const [condition, setCondition] = useState<AlertRuleRecord['condition']>('ABOVE_PRICE');
  const [thresholdValue, setThresholdValue] = useState(2550);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['alerts'],
    queryFn: () => apiFetch<AlertRuleRecord[]>('/alerts'),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch('/alerts', {
        method: 'POST',
        json: {
          symbol,
          condition,
          thresholdValue,
          channelInApp: true,
          channelEmail: false,
        },
      }),
    onSuccess: () => {
      toast.success('Alert rule created');
      void qc.invalidateQueries({ queryKey: ['alerts'] });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      apiFetch(`/alerts/${id}`, { method: 'PATCH', json: { active } }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['alerts'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/alerts/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Alert deleted');
      void qc.invalidateQueries({ queryKey: ['alerts'] });
    },
  });

  return (
    <AppShell
      title="Alert Management"
      subtitle="Configure custom price thresholds, volatility spikes, and AI setup alerts."
      icon={<BellRing className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <NotificationsSubNav />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-4 tk-card p-5 space-y-3 text-xs">
            <h2 className="font-display text-sm font-bold text-white flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-gold" /> Create Alert Rule
            </h2>
            <div>
              <label className="mb-1 block text-slate-400">Symbol</label>
              <input
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-400">Trigger Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as AlertRuleRecord['condition'])}
                className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 text-white"
              >
                <option value="ABOVE_PRICE">Price Above Target</option>
                <option value="BELOW_PRICE">Price Below Support</option>
                <option value="PCT_CHANGE_UP">Daily Gain ≥ Threshold (%)</option>
                <option value="PCT_CHANGE_DOWN">Daily Drop ≥ Threshold (%)</option>
                <option value="AI_TRADE_SETUP">AI Shifts to TRADE</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-slate-400">Threshold Value</label>
              <input
                type="number"
                value={thresholdValue}
                onChange={(e) => setThresholdValue(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white"
              />
            </div>
            <button
              type="button"
              onClick={() => createMutation.mutate()}
              className="tk-gold-cta w-full rounded-full py-2.5 font-bold"
            >
              Add Alert Rule
            </button>
          </div>

          <div className="lg:col-span-8 tk-card p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-white">Active Rules</h2>
            {error ? (
              <ErrorState message="Unable to fetch alert rules" onRetry={() => void refetch()} />
            ) : isLoading || !data ? (
              <SkeletonCard className="h-48" />
            ) : (
              <div className="space-y-2.5 text-xs">
                {data.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-surface-input p-3.5"
                  >
                    <div>
                      <div className="font-bold text-white">
                        {rule.symbol} — {rule.condition.replace(/_/g, ' ')} ({rule.thresholdValue})
                      </div>
                      <div className="text-slate-400">Triggered {rule.triggeredCount} times</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={rule.active}
                        onChange={(e) => toggleMutation.mutate({ id: rule.id, active: e.target.checked })}
                        aria-label={`Toggle alert for ${rule.symbol}`}
                        className="h-4 w-4 accent-amber-400"
                      />
                      <button
                        type="button"
                        onClick={() => deleteMutation.mutate(rule.id)}
                        className="text-slate-400 hover:text-signal-notrade"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
