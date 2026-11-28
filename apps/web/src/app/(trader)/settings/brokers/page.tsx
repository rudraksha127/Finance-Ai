'use client';

import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import type { BrokerConnectionRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { SettingsSubNav } from '@/components/settings/settings-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

export default function BrokerConnectionsPage() {
  const qc = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['settings', 'brokers'],
    queryFn: () => apiFetch<BrokerConnectionRecord[]>('/settings/brokers'),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, mode }: { id: string; mode: 'READ_ONLY_SYNC' | 'DISCONNECTED' }) =>
      apiFetch(`/settings/brokers/${id}`, { method: 'PATCH', json: { mode } }),
    onSuccess: () => {
      toast.success('Broker sync connection updated (Read-Only mode enforced)');
      void qc.invalidateQueries({ queryKey: ['settings', 'brokers'] });
    },
  });

  return (
    <AppShell
      title="Broker Connections (Read-Only)"
      subtitle="Sync holdings and order history safely without ever delegating live order execution."
      icon={<Link2 className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <SettingsSubNav />

        <div className="flex items-center gap-2 rounded-xl border border-gold/30 bg-gold/10 px-4 py-2.5 text-xs text-gold-bright">
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            <strong>Non-Execution Safety Guarantee:</strong> All broker connectors run strictly in <code>READ_ONLY_SYNC</code> mode. Autonomous order placement, modification, and cancellation are permanently disabled.
          </span>
        </div>

        {error ? (
          <ErrorState message="Unable to load broker connections" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-48" />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.map((brk) => {
              const connected = brk.mode === 'READ_ONLY_SYNC';
              return (
                <div key={brk.id} className="tk-card-gold p-5 flex items-center justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <h2 className="font-display text-base font-bold text-white">{brk.displayName}</h2>
                    <div className="font-mono text-slate-400">Account: {brk.maskedAccountId}</div>
                    <span
                      className={cn(
                        'inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                        connected ? 'bg-[#0C2A1F] text-signal-trade' : 'bg-slate-800 text-slate-400',
                      )}
                    >
                      {brk.mode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      toggleMutation.mutate({
                        id: brk.id,
                        mode: connected ? 'DISCONNECTED' : 'READ_ONLY_SYNC',
                      })
                    }
                    className={cn(
                      'rounded-full px-4 py-2 font-bold',
                      connected
                        ? 'border border-red-500/40 bg-red-950/40 text-signal-notrade'
                        : 'tk-gold-cta',
                    )}
                  >
                    {connected ? 'Disconnect' : 'Enable Read-Only Sync'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
