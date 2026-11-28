'use client';

import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Globe, Save } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { AiSubNav } from '@/components/ai/ai-sub-nav';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

const UNIVERSES = [
  { id: 'NSE' as const, label: 'NSE Equities & F&O', count: '2,431 symbols' },
  { id: 'BSE' as const, label: 'BSE Large & Mid Cap', count: '5,682 symbols' },
  { id: 'MCX' as const, label: 'MCX Commodities', count: '42 contracts' },
  { id: 'GLOBAL' as const, label: 'US & Global Leaders', count: '500+ tickers' },
];

const SECTORS = ['IT', 'Banking', 'Oil & Gas', 'Auto', 'FMCG', 'Pharma', 'Metal', 'PSU'];

export default function ScannerUniversePage() {
  const [selectedUniverses, setSelectedUniverses] = useState<Array<'NSE' | 'BSE' | 'MCX' | 'GLOBAL'>>([
    'NSE',
    'GLOBAL',
  ]);
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);

  const saveMutation = useMutation({
    mutationFn: () =>
      apiFetch('/ai/scanner/config', {
        method: 'PUT',
        json: {
          universes: selectedUniverses,
          minScore: 50,
          minConfidencePct: 50,
          decisions: ['TRADE', 'WAIT', 'NO_TRADE'],
          timeframes: ['5m', '15m', '1h', '1D'],
          sectors: selectedSectors,
        },
      }),
    onSuccess: () => toast.success('Scanner universe preferences updated.'),
    onError: () => toast.error('Failed to update scanner universe'),
  });

  const toggleUniverse = (id: 'NSE' | 'BSE' | 'MCX' | 'GLOBAL') => {
    setSelectedUniverses((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id],
    );
  };

  const toggleSector = (sec: string) => {
    setSelectedSectors((prev) =>
      prev.includes(sec) ? prev.filter((x) => x !== sec) : [...prev, sec],
    );
  };

  return (
    <AppShell
      title="Market & Universe Selection"
      subtitle="Configure which exchanges and sectors the MPFM AI scanner continuously evaluates."
      icon={<Globe className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <AiSubNav />

        <div className="tk-card p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-bold text-white mb-3">Active Market Universes</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {UNIVERSES.map((u) => {
                const active = selectedUniverses.includes(u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => toggleUniverse(u.id)}
                    className={cn(
                      'rounded-xl border p-4 text-left transition-all',
                      active ? 'border-gold bg-gold/10 shadow-gold' : 'border-slate-800 bg-surface-input',
                    )}
                  >
                    <div className="font-bold text-sm text-white">{u.label}</div>
                    <div className="text-xs text-slate-400 mt-1">{u.count}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="font-display text-base font-bold text-white mb-2">
              Sector Focus <span className="text-xs font-normal text-slate-400">(Leave empty for all sectors)</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              {SECTORS.map((sec) => {
                const active = selectedSectors.includes(sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => toggleSector(sec)}
                    className={cn(
                      'rounded-full border px-4 py-1.5 text-xs font-semibold',
                      active ? 'border-gold bg-gold/15 text-gold-bright' : 'border-slate-700 bg-surface-input text-slate-300',
                    )}
                  >
                    {sec}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
            className="tk-gold-cta inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold"
          >
            <Save className="h-4 w-4" />
            {saveMutation.isPending ? 'Saving...' : 'Save Universe Scope'}
          </button>
        </div>
      </div>
    </AppShell>
  );
}
