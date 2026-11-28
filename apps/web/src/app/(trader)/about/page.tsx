'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Info, Lock } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { SettingsSubNav } from '@/components/settings/settings-sub-nav';
import { SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

interface AboutPayload {
  name: string;
  version: string;
  engine: string;
  executionPolicy: string;
  disclaimers: string[];
}

export default function AboutLegalPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['system', 'about'],
    queryFn: () => apiFetch<AboutPayload>('/system/about'),
  });

  return (
    <AppShell
      title="About & Legal Disclaimers"
      subtitle="Platform governance, execution safety disclosures, and terms of decision-support use."
      icon={<Info className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <SettingsSubNav />

        {isLoading || !data ? (
          <SkeletonCard className="h-56" />
        ) : (
          <div className="tk-card-gold max-w-3xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  {data.name} v{data.version}
                </h2>
                <p className="text-gold">{data.engine}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-semibold text-gold-bright">
                <Lock className="h-3.5 w-3.5" /> Decision Support Only
              </span>
            </div>

            <p className="rounded-xl border border-slate-800 bg-surface-input p-3.5 text-slate-200">
              {data.executionPolicy}
            </p>

            <div className="space-y-2">
              <strong className="text-sm text-white block">Important Risk &amp; Regulatory Disclosures</strong>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
                {data.disclaimers.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
