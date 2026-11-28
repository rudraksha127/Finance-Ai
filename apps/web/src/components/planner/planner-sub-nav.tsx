'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calculator, CheckSquare, Layers, ListTodo, Shield, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { label: 'Trade Planner', href: '/planner', icon: Target },
  { label: 'Entry / Target / SL', href: '/planner/levels', icon: Layers },
  { label: 'Risk Calculator', href: '/planner/risk-calculator', icon: Calculator },
  { label: 'Payoff Scenarios', href: '/planner/scenarios', icon: Shield },
  { label: 'Pre-Trade Review', href: '/planner/review', icon: CheckSquare },
  { label: 'Plan Tracker', href: '/planner/tracker', icon: ListTodo },
];

export function PlannerSubNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Trade Planner Sections" className="flex flex-wrap items-center gap-2">
      {TABS.map((t) => {
        const Icon = t.icon;
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all',
              active
                ? 'tk-gold-cta border-transparent'
                : 'border-slate-800 bg-surface text-slate-300 hover:border-gold/40 hover:text-white',
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
