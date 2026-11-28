'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, FileBarChart, FlaskConical, GitCompare, Play, PlusSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { label: 'Strategy Library', href: '/research/strategies', icon: FlaskConical },
  { label: 'Strategy Builder', href: '/research/strategies/new', icon: PlusSquare },
  { label: 'Run Backtest', href: '/research/backtests/new', icon: Play },
  { label: 'Compare Strategies', href: '/research/compare', icon: GitCompare },
  { label: 'Stress Reports', href: '/research/reports', icon: FileBarChart },
  { label: 'Philosophies', href: '/research/philosophies', icon: BookOpen },
];

export function ResearchSubNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Research Lab Sections" className="flex flex-wrap items-center gap-2">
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
