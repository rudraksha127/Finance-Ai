'use client';

import React from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { SettingsSubNav } from '@/components/settings/settings-sub-nav';
import { SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

interface SessionRow {
  id: string;
  userAgent: string;
  ipAddress: string;
  createdAt: string;
  isCurrent: boolean;
}

export default function SecuritySettingsPage() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['settings', 'sessions'],
    queryFn: () => apiFetch<SessionRow[]>('/settings/security/sessions'),
  });

  const refreshMutation = useMutation({
    mutationFn: () => apiFetch('/auth/refresh', { method: 'POST' }),
    onSuccess: () => {
      toast.success('Session token rotated cleanly!');
      void qc.invalidateQueries({ queryKey: ['settings', 'sessions'] });
    },
    onError: () => toast.error('Could not rotate session'),
  });

  const revokeMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/settings/security/sessions/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Session revoked');
      void qc.invalidateQueries({ queryKey: ['settings', 'sessions'] });
    },
  });

  return (
    <AppShell
      title="Security & Account Settings"
      subtitle="Active session audit log, JWT token rotation, and password recovery controls."
      icon={<KeyRound className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <SettingsSubNav />

        <div className="tk-card p-5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <strong className="text-sm text-white block">Password &amp; Session Security</strong>
            <span className="text-slate-400">Update credentials via OTP recovery or rotate your active JWT cookie token.</span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={refreshMutation.isPending}
              onClick={() => refreshMutation.mutate()}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/30 px-4 py-2 font-semibold text-signal-trade hover:bg-emerald-950/60"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Rotate Session Token
            </button>
            <Link href="/forgot-password" className="rounded-full border border-gold/40 bg-gold/10 px-4 py-2 font-semibold text-gold-bright hover:bg-gold/20">
              Change Password
            </Link>
          </div>
        </div>

        <div className="tk-card p-5 space-y-3 text-xs">
          <h2 className="font-display text-sm font-bold text-white">Active Device Sessions</h2>
          {isLoading || !data ? (
            <SkeletonCard className="h-40" />
          ) : (
            data.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-surface-input p-3.5">
                <div>
                  <div className="font-semibold text-white">
                    {s.userAgent} {s.isCurrent && <span className="ml-2 rounded bg-emerald-950 px-2 py-0.5 text-[10px] text-signal-trade">Current</span>}
                  </div>
                  <div className="font-mono text-slate-400">IP: {s.ipAddress} · Started {new Date(s.createdAt).toLocaleString()}</div>
                </div>
                {!s.isCurrent && (
                  <button type="button" onClick={() => revokeMutation.mutate(s.id)} className="inline-flex items-center gap-1 text-signal-notrade hover:underline">
                    <Trash2 className="h-3.5 w-3.5" /> Revoke
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
