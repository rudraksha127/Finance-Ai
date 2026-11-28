'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, BarChart2, CandlestickChart, Layers, Table2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { label: 'Advanced Charts', href: '/charts', icon: CandlestickChart },
  { label: 'Technical Analysis', href: '/analysis/technical', icon: Activity },
  { label: 'Market Depth (L2)', href: '/market-depth', icon: Layers },
  { label: 'Options Chain', href: '/options-chain', icon: Table2 },
  { label: 'Futures Contracts', href: '/futures', icon: BarChart2 },
];

export function ChartsSubNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Charts and Derivatives" className="flex flex-wrap items-center gap-2">
      {TABS.map((t) => {
        const Icon = t.icon;
        const active = pathname.startsWith(t.href);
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
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
