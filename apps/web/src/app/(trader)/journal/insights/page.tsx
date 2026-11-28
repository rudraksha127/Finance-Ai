'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Lightbulb } from 'lucide-react';
import type { PerformanceAnalyticsPayload } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { JournalSubNav } from '@/components/journal/journal-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency } from '@/lib/format';

export default function LearningInsightsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['journal', 'analytics'],
    queryFn: () => apiFetch<PerformanceAnalyticsPayload>('/journal/analytics'),
  });

  return (
    <AppShell
      title="Learning & Mistake Insights"
      subtitle="Quantify behavioral cost of plan deviations and reinforce profitable habits."
      icon={<Lightbulb className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <JournalSubNav />

        {error ? (
          <ErrorState message="Unable to load learning insights" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="tk-card p-5 space-y-3 text-xs">
              <h2 className="font-display text-sm font-bold text-signal-notrade">Mistake Cost Breakdown</h2>
              {data.mistakeBreakdown.length === 0 ? (
                <p className="text-slate-400">Zero tagged mistakes — great plan adherence!</p>
              ) : (
                data.mistakeBreakdown.map((m) => (
                  <div key={m.tag} className="flex items-center justify-between rounded-xl border border-red-500/25 bg-red-950/20 p-3">
                    <span className="font-semibold text-white">{m.tag} ({m.count}x)</span>
                    <span className="font-mono font-bold text-signal-notrade">-{formatCurrency(m.costInr, 'INR')}</span>
                  </div>
                ))
              )}
            </div>

            <div className="tk-card-gold p-5 space-y-3 text-xs">
              <h2 className="font-display text-sm font-bold text-gold-bright">Actionable Learning Insights</h2>
              {data.learningInsights.map((ins) => (
                <div key={ins.id} className="rounded-xl border border-slate-800 bg-surface-input p-3.5 space-y-1">
                  <strong className="text-white text-sm">{ins.title}</strong>
                  <p className="text-slate-300">{ins.observation}</p>
                  <p className="text-emerald-300"><strong>Next Step:</strong> {ins.action}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
