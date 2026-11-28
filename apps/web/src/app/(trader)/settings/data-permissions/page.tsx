'use client';

import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Download, Save, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import type { DataPermissionSettings } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { SettingsSubNav } from '@/components/settings/settings-sub-nav';
import { SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

export default function DataPermissionsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['settings', 'data-permissions'],
    queryFn: () => apiFetch<DataPermissionSettings>('/settings/data-permissions'),
  });

  const [perms, setPerms] = useState<DataPermissionSettings | null>(null);

  useEffect(() => {
    if (data) setPerms(data);
  }, [data]);

  const mutation = useMutation({
    mutationFn: (body: DataPermissionSettings) =>
      apiFetch('/settings/data-permissions', { method: 'PUT', json: body }),
    onSuccess: () => toast.success('Privacy permissions saved'),
  });

  const handleExport = async () => {
    const payload = await apiFetch('/settings/export');
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trader-king-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Workspace data exported!');
  };

  return (
    <AppShell
      title="Privacy & Data Permissions"
      subtitle="Control AI personalization retention and export your trading workspace archive."
      icon={<ShieldCheck className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <SettingsSubNav />

        {isLoading || !perms ? (
          <SkeletonCard className="h-56" />
        ) : (
          <div className="tk-card max-w-2xl p-6 space-y-4 text-xs">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-slate-200">Store AI Analysis History in Workspace</span>
              <input type="checkbox" checked={perms.allowAiAnalysisHistory} onChange={(e) => setPerms({ ...perms, allowAiAnalysisHistory: e.target.checked })} className="h-4 w-4 accent-amber-400" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-slate-200">Generate Post-Trade Behavioral Insights</span>
              <input type="checkbox" checked={perms.allowJournalLearningInsights} onChange={(e) => setPerms({ ...perms, allowJournalLearningInsights: e.target.checked })} className="h-4 w-4 accent-amber-400" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-slate-200">Anonymous Performance Diagnostics</span>
              <input type="checkbox" checked={perms.allowAnonTelemetry} onChange={(e) => setPerms({ ...perms, allowAnonTelemetry: e.target.checked })} className="h-4 w-4 accent-amber-400" />
            </label>

            <div className="flex flex-wrap gap-3 pt-2">
              <button type="button" onClick={() => mutation.mutate(perms)} className="tk-gold-cta inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-bold">
                <Save className="h-4 w-4" /> Save Permissions
              </button>
              <button type="button" onClick={handleExport} className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-surface-input px-5 py-2.5 font-semibold text-white hover:border-gold/40">
                <Download className="h-4 w-4 text-gold" /> Export My Data (JSON)
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
