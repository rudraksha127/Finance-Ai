'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckSquare, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { PlannerSubNav } from '@/components/planner/planner-sub-nav';

const CHECKLIST = [
  'Higher-timeframe trend & sector breadth align with my setup direction.',
  'Risk/Reward ratio is ≥ 1.5 and stop-loss sits at structural invalidation.',
  'Position size adheres strictly to max risk % per trade.',
  'Checked Economic Calendar for imminent High-Impact macro releases.',
  'Confirmed setup manually on external broker chart before entering.',
];

export default function PreTradeReviewPage() {
  const [checked, setChecked] = useState<boolean[]>(CHECKLIST.map(() => false));
  const allReady = checked.every(Boolean);

  return (
    <AppShell
      title="Pre-Trade Review & Checklist"
      subtitle="Verify discipline guardrails before manually executing any trade."
      icon={<CheckSquare className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <PlannerSubNav />

        <div className="tk-card-gold max-w-2xl p-6 space-y-4">
          <div className="space-y-2.5">
            {CHECKLIST.map((item, idx) => (
              <label
                key={item}
                className="flex items-start gap-3 rounded-xl border border-slate-800 bg-surface-input p-3.5 text-xs text-slate-200 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked[idx]}
                  onChange={(e) =>
                    setChecked((prev) => prev.map((v, i) => (i === idx ? e.target.checked : v)))
                  }
                  className="mt-0.5 h-4 w-4 accent-amber-400"
                />
                <span>{item}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-bright">
              <ShieldCheck className="h-4 w-4" />
              {allReady ? 'Discipline Checklist Complete' : `${checked.filter(Boolean).length} / ${CHECKLIST.length} Verified`}
            </span>
            <Link
              href="/planner"
              className="tk-gold-cta rounded-full px-5 py-2 text-xs font-bold"
            >
              Proceed to Trade Planner
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
