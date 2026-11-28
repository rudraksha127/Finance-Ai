'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sparkles } from 'lucide-react';
import type { JournalEntryRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { JournalSubNav } from '@/components/journal/journal-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

export default function AiPostTradeReviewPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['journal'],
    queryFn: () => apiFetch<JournalEntryRecord[]>('/journal'),
  });

  return (
    <AppShell
      title="AI Post-Trade Review"
      subtitle="Automated behavioral feedback comparing your trade execution against MPFM signals."
      icon={<Sparkles className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <JournalSubNav />

        {error ? (
          <ErrorState message="Unable to fetch reviews" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="space-y-3">
            {data.map((item) => (
              <div key={item.id} className="tk-card-gold p-5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="font-display text-base text-white">
                    {item.symbol} ({item.strategyName})
                  </strong>
                  <span className="font-mono font-bold text-gold">{item.outcome}</span>
                </div>
                <p className="text-slate-200">{item.aiReviewSummary}</p>
                <p className="text-emerald-300"><strong>Coach Recommendation:</strong> {item.improvementAction}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
