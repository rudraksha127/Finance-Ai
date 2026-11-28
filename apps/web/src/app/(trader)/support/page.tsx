'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { HelpCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { SettingsSubNav } from '@/components/settings/settings-sub-nav';
import { SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

interface FaqPayload {
  categories: Array<{
    id: string;
    title: string;
    items: Array<{ q: string; a: string }>;
  }>;
}

export default function HelpSupportPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['support', 'faq'],
    queryFn: () => apiFetch<FaqPayload>('/support/faq'),
  });

  return (
    <AppShell
      title="Help, FAQ & Support"
      subtitle="Guidance on interpreting MPFM decisions, position sizing, and broker safety."
      icon={<HelpCircle className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <SettingsSubNav />

        {isLoading || !data ? (
          <SkeletonCard className="h-56" />
        ) : (
          <div className="space-y-4">
            {data.categories.map((cat) => (
              <div key={cat.id} className="tk-card p-5 space-y-3 text-xs">
                <h2 className="font-display text-base font-bold text-gold-bright">{cat.title}</h2>
                {cat.items.map((item) => (
                  <div key={item.q} className="rounded-xl border border-slate-800 bg-surface-input p-4 space-y-1">
                    <strong className="text-sm text-white block">{item.q}</strong>
                    <p className="text-slate-300 leading-relaxed">{item.a}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
