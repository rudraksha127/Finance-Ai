'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { Filter, Save } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { AiSubNav } from '@/components/ai/ai-sub-nav';
import { apiFetch } from '@/lib/api-client';

export default function ScannerFiltersPage() {
  const router = useRouter();
  const [minScore, setMinScore] = useState(55);
  const [minConfidencePct, setMinConfidencePct] = useState(55);
  const [includeWait, setIncludeWait] = useState(true);
  const [includeNoTrade, setIncludeNoTrade] = useState(true);

  const mutation = useMutation({
    mutationFn: () => {
      const decisions: Array<'TRADE' | 'WAIT' | 'NO_TRADE'> = ['TRADE'];
      if (includeWait) decisions.push('WAIT');
      if (includeNoTrade) decisions.push('NO_TRADE');
      return apiFetch('/ai/scanner/config', {
        method: 'PUT',
        json: {
          universes: ['NSE', 'GLOBAL'],
          minScore,
          minConfidencePct,
          decisions,
          timeframes: ['5m', '15m', '1h', '1D'],
          sectors: [],
        },
      });
    },
    onSuccess: () => {
      toast.success('Scanner filters applied');
      router.push('/ai/scanner');
    },
  });

  return (
    <AppShell
      title="Scanner Filters"
      subtitle="Fine-tune minimum MPFM setup score, confidence threshold, and decision states."
      icon={<Filter className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <AiSubNav />

        <div className="tk-card max-w-2xl p-6 space-y-5 text-xs">
          <div>
            <div className="flex justify-between mb-1.5">
              <span className="font-semibold text-white">Minimum Setup Quality Score</span>
              <span className="font-mono font-bold text-gold">{minScore} / 100</span>
            </div>
            <input
              type="range"
              min={20}
              max={95}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1.5">
              <span className="font-semibold text-white">Minimum Confidence %</span>
              <span className="font-mono font-bold text-gold">{minConfidencePct}%</span>
            </div>
            <input
              type="range"
              min={30}
              max={90}
              value={minConfidencePct}
              onChange={(e) => setMinConfidencePct(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-slate-200">Include WAIT setups (awaiting confirmation)</span>
              <input
                type="checkbox"
                checked={includeWait}
                onChange={(e) => setIncludeWait(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-slate-200">Include NO TRADE warnings (high risk / conflicting)</span>
              <input
                type="checkbox"
                checked={includeNoTrade}
                onChange={(e) => setIncludeNoTrade(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
            className="tk-gold-cta inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold"
          >
            <Save className="h-4 w-4" />
            Apply Filters &amp; View Scanner
          </button>
        </div>
      </div>
    </AppShell>
  );
}
