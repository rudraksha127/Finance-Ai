'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Newspaper } from 'lucide-react';
import type { MarketOverviewPayload } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { AiSubNav } from '@/components/ai/ai-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

export default function AiNewsImpactPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['markets', 'overview'],
    queryFn: () => apiFetch<MarketOverviewPayload>('/markets/overview'),
  });

  return (
    <AppShell
      title="AI News & Event Impact"
      subtitle="Macro releases and headline sentiment scored against domestic and global sector exposure."
      icon={<Newspaper className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <AiSubNav />

        {error ? (
          <ErrorState message="Unable to load news impact" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="tk-card p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-white">Scored Headlines</h2>
              {data.news.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-800 bg-surface-input p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{item.title}</span>
                    <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-bold text-gold">
                      {item.impact}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {item.source} · {item.timeAgo}
                  </div>
                </div>
              ))}
            </div>

            <div className="tk-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-white">Macro Event Risk Windows</h2>
                <Link href="/markets/economic-calendar" className="text-xs text-gold hover:underline">
                  Full Calendar →
                </Link>
              </div>
              {data.upcomingEvents.map((ev) => (
                <div key={ev.id} className="rounded-xl border border-slate-800 bg-surface-input p-4 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <strong className="text-white">{ev.event}</strong>
                    <span className="font-mono text-gold">{ev.timeIst} IST</span>
                  </div>
                  <p className="text-slate-400">{ev.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
