'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen } from 'lucide-react';
import type { PhilosophyProfile } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { ResearchSubNav } from '@/components/research/research-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

export default function TradingPhilosophiesPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['research', 'philosophies'],
    queryFn: () =>
      apiFetch<{ philosophies: PhilosophyProfile[]; mlConnected: boolean }>('/research/philosophies'),
  });

  return (
    <AppShell
      title="Trading Philosophy Profiles"
      subtitle="Understand the core principles behind Trader King's Multi-Philosophy Financial Model (MPFM)."
      icon={<BookOpen className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <ResearchSubNav />

        {error ? (
          <ErrorState message="Unable to load trading philosophies" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {data.philosophies.map((p) => (
              <div key={p.id} className="tk-card-gold p-5 space-y-3 text-xs">
                <div>
                  <h2 className="font-display text-base font-bold text-gold-bright">{p.name}</h2>
                  <p className="text-slate-400">{p.school}</p>
                </div>
                <div>
                  <div className="font-semibold text-white mb-1">Core Principles</div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-300">
                    {p.corePrinciples.map((c) => <li key={c}>{c}</li>)}
                  </ul>
                </div>
                <div>
                  <div className="font-semibold text-signal-trade mb-1">Favored Conditions</div>
                  <p className="text-slate-300">{p.favoredConditions.join(' · ')}</p>
                </div>
                <div>
                  <div className="font-semibold text-signal-notrade mb-1">Avoid Conditions</div>
                  <p className="text-slate-300">{p.avoidConditions.join(' · ')}</p>
                </div>
                <p className="border-t border-slate-800 pt-2 text-[11px] text-slate-400">{p.disclaimer}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
