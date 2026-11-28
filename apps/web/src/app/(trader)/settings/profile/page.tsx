'use client';

import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Save, User } from 'lucide-react';
import { toast } from 'sonner';
import type { UpdateProfileInput } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { SettingsSubNav } from '@/components/settings/settings-sub-nav';
import { SkeletonCard } from '@/components/feedback/state-blocks';
import { useAuth } from '@/components/providers/auth-provider';
import { apiFetch } from '@/lib/api-client';

export default function ProfilePreferencesPage() {
  const { refreshSession } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['settings', 'profile'],
    queryFn: () =>
      apiFetch<{
        user: {
          fullName: string;
          email: string;
          displayCurrency: 'INR' | 'USD';
          timezone: string;
          defaultExchange: 'NSE' | 'BSE' | 'MCX' | 'GLOBAL';
          tradingStyle: 'INTRADAY' | 'SWING' | 'POSITIONAL' | 'INVESTMENT';
          riskAppetite: 'CONSERVATIVE' | 'MODERATE' | 'AGGRESSIVE';
        };
      }>('/settings/profile'),
  });

  const [form, setForm] = useState<UpdateProfileInput>({
    fullName: '',
    displayCurrency: 'INR',
    timezone: 'Asia/Kolkata',
    defaultExchange: 'NSE',
    tradingStyle: 'INTRADAY',
    riskAppetite: 'MODERATE',
  });

  useEffect(() => {
    if (data?.user) {
      setForm({
        fullName: data.user.fullName,
        displayCurrency: data.user.displayCurrency,
        timezone: data.user.timezone,
        defaultExchange: data.user.defaultExchange,
        tradingStyle: data.user.tradingStyle,
        riskAppetite: data.user.riskAppetite,
      });
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: () => apiFetch('/settings/profile', { method: 'PUT', json: form }),
    onSuccess: async () => {
      await refreshSession();
      toast.success('Profile preferences updated!');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Update failed'),
  });

  return (
    <AppShell
      title="Profile & Preferences"
      subtitle="Personalize display currency, default exchange, trading style, and risk profile."
      icon={<User className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <SettingsSubNav />

        {isLoading ? (
          <SkeletonCard className="h-64" />
        ) : (
          <div className="tk-card max-w-2xl p-6 space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><label className="text-slate-400 block mb-1">Full Name</label><input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 text-white" /></div>
              <div>
                <label className="text-slate-400 block mb-1">Display Currency</label>
                <select value={form.displayCurrency} onChange={(e) => setForm({ ...form, displayCurrency: e.target.value as 'INR' | 'USD' })} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 text-white">
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Default Exchange</label>
                <select value={form.defaultExchange} onChange={(e) => setForm({ ...form, defaultExchange: e.target.value as typeof form.defaultExchange })} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 text-white">
                  <option value="NSE">NSE</option>
                  <option value="BSE">BSE</option>
                  <option value="MCX">MCX</option>
                  <option value="GLOBAL">GLOBAL</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Trading Style</label>
                <select value={form.tradingStyle} onChange={(e) => setForm({ ...form, tradingStyle: e.target.value as typeof form.tradingStyle })} className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2 text-white">
                  <option value="INTRADAY">Intraday</option>
                  <option value="SWING">Swing</option>
                  <option value="POSITIONAL">Positional</option>
                  <option value="INVESTMENT">Investment</option>
                </select>
              </div>
            </div>

            <button type="button" onClick={() => mutation.mutate()} className="tk-gold-cta inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-bold">
              <Save className="h-4 w-4" /> Save Profile
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
