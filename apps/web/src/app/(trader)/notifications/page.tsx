'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, Send, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { NotificationItem } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { NotificationsSubNav } from '@/components/notifications/notifications-sub-nav';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';
import { formatRelativeTime } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function NotificationCenterPage() {
  const qc = useQueryClient();
  const [category, setCategory] = useState('ALL');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['notifications', category],
    queryFn: () =>
      apiFetch<{ items: NotificationItem[]; unreadCount: number }>(
        category === 'ALL' ? '/notifications' : `/notifications?category=${category}`,
      ),
  });

  const markAllMutation = useMutation({
    mutationFn: () => apiFetch('/notifications/read-all', { method: 'PATCH' }),
    onSuccess: () => {
      toast.success('All notifications marked read');
      void qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const testMutation = useMutation({
    mutationFn: () => apiFetch('/notifications/test', { method: 'POST' }),
    onSuccess: () => {
      toast.success('Test real-time alert dispatched!');
      void qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const dismissMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/notifications/${id}`, { method: 'DELETE' }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  return (
    <AppShell
      title="Notification Center"
      subtitle="Real-time AI setup triggers, price alerts, macro reminders, and risk notifications."
      icon={<Bell className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <NotificationsSubNav />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => testMutation.mutate()}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs font-semibold text-gold-bright hover:bg-gold/20"
            >
              <Send className="h-3.5 w-3.5" /> Test Live Push
            </button>
            <button
              type="button"
              onClick={() => markAllMutation.mutate()}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-surface px-4 py-1.5 text-xs font-semibold text-slate-200 hover:border-gold/40"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark All Read
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          {['ALL', 'OPPORTUNITY', 'PRICE_ALERT', 'RISK_ALERT', 'POSITION_UPDATE', 'MARKET_EVENT'].map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'rounded-full border px-3 py-1 font-semibold',
                  category === cat
                    ? 'border-gold bg-gold/15 text-gold-bright'
                    : 'border-slate-800 bg-surface text-slate-400',
                )}
              >
                {cat.replace('_', ' ')}
              </button>
            ),
          )}
        </div>

        {error ? (
          <ErrorState message="Unable to load notifications" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-64" />
        ) : data.items.length === 0 ? (
          <EmptyState
            title="You're all caught up"
            description="No notifications match the selected category."
          />
        ) : (
          <div className="space-y-2.5">
            {data.items.map((item) => (
              <div
                key={item.id}
                className={cn(
                  'tk-card flex items-start justify-between gap-4 p-4 text-xs',
                  !item.read && 'border-gold/40',
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-gold">
                      {item.category}
                    </span>
                    <strong className="text-sm text-white">{item.title}</strong>
                    {!item.read && <span className="h-2 w-2 rounded-full bg-gold" />}
                  </div>
                  <p className="text-slate-300">{item.message}</p>
                  {item.actionHref && (
                    <Link href={item.actionHref} className="inline-block text-gold hover:underline pt-1">
                      Inspect Related Screen →
                    </Link>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0 text-slate-400">
                  <span>{formatRelativeTime(item.createdAt)}</span>
                  <button
                    type="button"
                    onClick={() => dismissMutation.mutate(item.id)}
                    aria-label="Dismiss notification"
                    className="rounded p-1 hover:text-signal-notrade"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
