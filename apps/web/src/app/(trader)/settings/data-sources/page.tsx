'use client';

import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, Database, Play } from 'lucide-react';
import { toast } from 'sonner';
import type { DataSourceRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { SettingsSubNav } from '@/components/settings/settings-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

interface SystemMetricsPayload {
  httpLatency: { totalRequests: number; errorCount: number; p50Ms: number; p95Ms: number; p99Ms: number };
  ingestion: {
    metrics: { acceptedTicks: number; duplicateTicksDropped: number; outOfOrderDropped: number; staleSymbolsCount: number };
  };
  workers: Array<{
    name: string;
    runs: number;
    failures: number;
    lastStatus: string;
    lastDurationMs: number;
    lastRunAt: string | null;
  }>;
}

export default function DataSourcesPage() {
  const qc = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['settings', 'data-sources'],
    queryFn: () => apiFetch<DataSourceRecord[]>('/settings/data-sources'),
  });

  const metricsQuery = useQuery({
    queryKey: ['system', 'metrics'],
    queryFn: () => apiFetch<SystemMetricsPayload>('/system/metrics'),
  });

  const runWorkerMutation = useMutation({
    mutationFn: () => apiFetch('/workers/run-cycle', { method: 'POST' }),
    onSuccess: () => {
      toast.success('Background ingestion & MPFM scan cycle completed!');
      void qc.invalidateQueries({ queryKey: ['system', 'metrics'] });
    },
  });

  return (
    <AppShell
      title="Data Sources, Ingestion & Worker Telemetry"
      subtitle="Live connectivity status, feed latency, deduplication stats, and autonomous worker execution."
      icon={<Database className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <SettingsSubNav />

        {error ? (
          <ErrorState message="Unable to inspect data sources" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-56" />
        ) : (
          <div className="space-y-5">
            <div className="space-y-3">
              {data.map((ds) => (
                <div key={ds.id} className="tk-card p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <strong className="font-display text-base text-white">{ds.name}</strong>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                          ds.status === 'CONNECTED'
                            ? 'bg-[#0C2A1F] text-signal-trade'
                            : ds.status === 'DELAYED'
                              ? 'bg-amber-950/60 text-gold'
                              : 'bg-slate-800 text-slate-400',
                        )}
                      >
                        {ds.status}
                      </span>
                    </div>
                    <div className="text-slate-300">{ds.provider} · {ds.coverage}</div>
                    <div className="text-slate-400">{ds.entitlementNote}</div>
                  </div>
                  <span className="font-mono text-gold-bright">{ds.latencyLabel}</span>
                </div>
              ))}
            </div>

            {metricsQuery.data && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 text-xs">
                <div className="tk-card p-5 space-y-3">
                  <h2 className="font-display text-sm font-bold text-white flex items-center gap-1.5">
                    <Activity className="h-4 w-4 text-gold" /> API Latency &amp; Stream Health
                  </h2>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-lg bg-surface-input p-2.5"><span className="text-slate-400 block">P50 / P95</span><strong className="font-mono">{metricsQuery.data.httpLatency.p50Ms}ms / {metricsQuery.data.httpLatency.p95Ms}ms</strong></div>
                    <div className="rounded-lg bg-surface-input p-2.5"><span className="text-slate-400 block">Accepted Ticks</span><strong className="font-mono text-signal-trade">{metricsQuery.data.ingestion.metrics.acceptedTicks}</strong></div>
                    <div className="rounded-lg bg-surface-input p-2.5"><span className="text-slate-400 block">Dedup / Stale</span><strong className="font-mono text-gold">{metricsQuery.data.ingestion.metrics.duplicateTicksDropped} / {metricsQuery.data.ingestion.metrics.staleSymbolsCount}</strong></div>
                  </div>
                </div>

                <div className="tk-card-gold p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-sm font-bold text-gold-bright">Autonomous Background Workers</h2>
                    <button
                      type="button"
                      disabled={runWorkerMutation.isPending}
                      onClick={() => runWorkerMutation.mutate()}
                      className="tk-gold-cta inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-bold"
                    >
                      <Play className="h-3 w-3" /> {runWorkerMutation.isPending ? 'Running...' : 'Run Cycle Now'}
                    </button>
                  </div>
                  {metricsQuery.data.workers.map((w) => (
                    <div key={w.name} className="flex items-center justify-between rounded-lg bg-surface-input px-3 py-2">
                      <span className="font-mono font-semibold text-white">{w.name}</span>
                      <span className="font-mono text-slate-300">
                        {w.lastStatus} · runs: {w.runs} ({w.lastDurationMs}ms)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
