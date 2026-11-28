'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, BookOpen } from 'lucide-react';
import type { JournalEntryRecord } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatCurrency } from '@/lib/format';

export default function TradeRecordDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['journal', id],
    queryFn: () => apiFetch<JournalEntryRecord>(`/journal/${id}`),
  });

  return (
    <AppShell
      title={data ? `${data.symbol} — Trade Record` : 'Trade Record Detail'}
      subtitle="Execution thesis, discipline verification, and AI post-trade takeaway."
      icon={<BookOpen className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <Link href="/journal" className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-gold">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Journal
        </Link>

        {error ? (
          <ErrorState message="Journal entry not found" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="tk-card-gold p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                {data.symbol} — {data.outcome} ({formatCurrency(data.pnl, 'INR', { signed: true })})
              </h2>
              <span className="font-mono text-slate-400">{data.tradeDate.slice(0, 10)}</span>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-surface-input p-4"><strong className="text-white block mb-1">Entry Reason</strong><p className="text-slate-300">{data.entryReason}</p></div>
              <div className="rounded-xl bg-surface-input p-4"><strong className="text-white block mb-1">Exit Reason</strong><p className="text-slate-300">{data.exitReason}</p></div>
            </div>
            <div className="rounded-xl border border-gold/35 bg-gold/10 p-4 space-y-1">
              <strong className="text-gold-bright block">AI Post-Trade Summary</strong>
              <p className="text-slate-200">{data.aiReviewSummary}</p>
              <p className="text-emerald-300 pt-1"><strong>Next Action:</strong> {data.improvementAction}</p>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
