'use client';

import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Save, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import type { UpdateRiskPreferencesInput } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { SettingsSubNav } from '@/components/settings/settings-sub-nav';
import { SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

export default function RiskPreferencesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['settings', 'risk'],
    queryFn: () => apiFetch<UpdateRiskPreferencesInput>('/settings/risk'),
  });

  const [prefs, setPrefs] = useState<UpdateRiskPreferencesInput | null>(null);

  useEffect(() => {
    if (data) setPrefs(data);
  }, [data]);

  const mutation = useMutation({
    mutationFn: (body: UpdateRiskPreferencesInput) =>
      apiFetch('/settings/risk', { method: 'PUT', json: body }),
    onSuccess: () => toast.success('Risk guardrails updated!'),
  });

  return (
    <AppShell
      title="Risk & Safety Preferences"
      subtitle="Default capital limits, daily loss stops, and minimum Risk/Reward enforcement."
      icon={<ShieldAlert className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <SettingsSubNav />

        {isLoading || !prefs ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="tk-card max-w-2xl p-6 space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><label className="text-slate-400 block mb-1">Default Capital (₹)</label><input type="number" value={prefs.defaultCapitalInr} onChange={(e) => setPrefs({ ...prefs, defaultCapitalInr: Number(e.target.value) })} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
              <div><label className="text-slate-400 block mb-1">Max Risk / Trade (%)</label><input type="number" step="0.1" value={prefs.maxRiskPerTradePct} onChange={(e) => setPrefs({ ...prefs, maxRiskPerTradePct: Number(e.target.value) })} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
              <div><label className="text-slate-400 block mb-1">Max Daily Loss Limit (%)</label><input type="number" step="0.5" value={prefs.maxDailyLossPct} onChange={(e) => setPrefs({ ...prefs, maxDailyLossPct: Number(e.target.value) })} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
              <div><label className="text-slate-400 block mb-1">Warn Below R:R Ratio</label><input type="number" step="0.1" value={prefs.blockLowRrBelow} onChange={(e) => setPrefs({ ...prefs, blockLowRrBelow: Number(e.target.value) })} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 font-mono text-white" /></div>
            </div>
            <label className="flex items-center justify-between cursor-pointer pt-2">
              <span className="text-slate-200">Require explicit invalidation note on every Trade Plan</span>
              <input type="checkbox" checked={prefs.requireInvalidationNote} onChange={(e) => setPrefs({ ...prefs, requireInvalidationNote: e.target.checked })} className="h-4 w-4 accent-amber-400" />
            </label>
            <button type="button" onClick={() => mutation.mutate(prefs)} className="tk-gold-cta inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-bold">
              <Save className="h-4 w-4" /> Save Risk Guardrails
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
