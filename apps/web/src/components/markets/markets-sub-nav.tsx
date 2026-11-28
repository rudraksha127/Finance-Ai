'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  BarChart3,
  Calendar,
  Compass,
  Filter,
  Flame,
  ListChecks,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const MARKET_TABS = [
  { label: 'Overview', href: '/markets/overview', icon: Compass },
  { label: 'Indices & Sectors', href: '/markets/indices-sectors', icon: BarChart3 },
  { label: 'Market Breadth', href: '/markets/breadth', icon: Activity },
  { label: 'Market Movers', href: '/markets/movers', icon: Flame },
  { label: 'Economic Calendar', href: '/markets/economic-calendar', icon: Calendar },
  { label: 'Screener', href: '/markets/screener', icon: Filter },
  { label: 'My Watchlists', href: '/watchlists', icon: ListChecks },
];

export function MarketsSubNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Market sections" className="flex flex-wrap items-center gap-2 pb-1">
      {MARKET_TABS.map((tab) => {
        const Icon = tab.icon;
        const active = pathname === tab.href || (tab.href === '/watchlists' && pathname.startsWith('/watchlists'));
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all',
              active
                ? 'tk-gold-cta border-transparent'
                : 'border-slate-800 bg-surface text-slate-300 hover:border-gold/40 hover:text-white',
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
