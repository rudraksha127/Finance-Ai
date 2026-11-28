'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import type { PortfolioOverviewPayload } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { PortfolioSubNav } from '@/components/portfolio/portfolio-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatRelativeTime } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function PortfolioRiskEventsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['portfolio', 'risk-events'],
    queryFn: () => apiFetch<PortfolioOverviewPayload['riskEvents']>('/portfolio/risk-events'),
  });

  return (
    <AppShell
      title="Portfolio Risk Events"
      subtitle="Automated drawdown, concentration, and stop-proximity monitoring alerts."
      icon={<AlertTriangle className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <PortfolioSubNav />

        {error ? (
          <ErrorState message="Unable to load risk events" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-56" />
        ) : (
          <div className="space-y-3">
            {data.map((ev) => (
              <div key={ev.id} className="tk-card p-5 flex items-start justify-between gap-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                        ev.severity === 'HIGH'
                          ? 'bg-red-950/60 text-signal-notrade border border-red-500/40'
                          : 'bg-amber-950/60 text-gold border border-gold/40',
                      )}
                    >
                      {ev.severity}
                    </span>
                    <strong className="text-sm text-white">{ev.title}</strong>
                  </div>
                  <p className="text-slate-300">{ev.detail}</p>
                </div>
                <span className="text-slate-400 shrink-0">{formatRelativeTime(ev.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
