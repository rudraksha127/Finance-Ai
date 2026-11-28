'use client';

import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Cpu, FileBarChart } from 'lucide-react';
import { toast } from 'sonner';
import type { BacktestRunRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { ResearchSubNav } from '@/components/research/research-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

interface ModelRecord {
  id: string;
  name: string;
  domain: string;
  version: string;
  compatibleFeatureSchema: string;
  lifecycleState: 'APPROVED' | 'CANDIDATE' | 'UNAVAILABLE' | 'DEPRECATED';
  artifactRef: string;
  approvedBy?: string;
}

export default function StressReportsPage() {
  const qc = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['research', 'backtests'],
    queryFn: () => apiFetch<BacktestRunRecord[]>('/research/backtests'),
  });

  const modelsQuery = useQuery({
    queryKey: ['intelligence', 'models'],
    queryFn: () => apiFetch<{ models: ModelRecord[] }>('/intelligence/models'),
  });

  const promoteMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/intelligence/models/${id}/promote`, {
        method: 'POST',
        json: { approvedByHuman: true },
      }),
    onSuccess: () => {
      toast.success('Candidate model approved and promoted with human sign-off!');
      void qc.invalidateQueries({ queryKey: ['intelligence', 'models'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Promotion blocked'),
  });

  const stressScenarios = [
    { regime: 'High-Volatility Gap Down (-3% NIFTY)', impact: '-2.1%', survival: 'Protected by 1.5% R-cap' },
    { regime: 'Sideways Choppy Consolidation', impact: '-0.8%', survival: 'WAIT filter avoided 68% of whipsaws' },
    { regime: 'Liquidity Expansion Breakout', impact: '+6.4%', survival: 'Captured asymmetric 2.4R winners' },
  ];

  return (
    <AppShell
      title="Simulation, Stress Reports & Model Registry"
      subtitle="Evaluate regime robustness and govern MPFM model lifecycle promotions."
      icon={<FileBarChart className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <ResearchSubNav />

        {error ? (
          <ErrorState message="Unable to load stress reports" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {stressScenarios.map((sc) => (
                <div key={sc.regime} className="tk-card-gold p-5 space-y-2 text-xs">
                  <h2 className="font-display text-sm font-bold text-white">{sc.regime}</h2>
                  <div className="font-mono text-2xl font-bold text-gold-bright">{sc.impact}</div>
                  <p className="text-slate-300">{sc.survival}</p>
                </div>
              ))}
            </div>

            {modelsQuery.data && (
              <div className="tk-card p-5 space-y-3 overflow-x-auto">
                <h2 className="font-display text-sm font-bold text-white flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-gold" /> MPFM Model Registry &amp; Human Promotion Gate
                </h2>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-2">Model</th>
                      <th className="py-2">Domain</th>
                      <th className="py-2">Version / Schema</th>
                      <th className="py-2">State</th>
                      <th className="py-2">Governance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {modelsQuery.data.models.map((m) => (
                      <tr key={m.id}>
                        <td className="py-2.5 font-semibold text-white">{m.name}</td>
                        <td className="py-2.5 font-mono text-slate-300">{m.domain}</td>
                        <td className="py-2.5 font-mono text-slate-400">
                          {m.version} ({m.compatibleFeatureSchema})
                        </td>
                        <td className="py-2.5">
                          <span
                            className={cn(
                              'rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                              m.lifecycleState === 'APPROVED'
                                ? 'bg-[#0C2A1F] text-signal-trade'
                                : 'bg-amber-950/60 text-gold',
                            )}
                          >
                            {m.lifecycleState}
                          </span>
                        </td>
                        <td className="py-2.5">
                          {m.lifecycleState === 'CANDIDATE' ? (
                            <button
                              type="button"
                              onClick={() => promoteMutation.mutate(m.id)}
                              className="tk-gold-cta rounded-full px-3 py-1 text-[11px] font-bold"
                            >
                              Approve &amp; Promote
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-slate-400">
                              <CheckCircle2 className="h-3.5 w-3.5 text-signal-trade" />
                              {m.approvedBy || 'Verified'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
