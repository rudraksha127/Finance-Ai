'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, AlertTriangle, Briefcase, Layers, PieChart, ReceiptText, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { label: 'Overview', href: '/portfolio', icon: Briefcase },
  { label: 'Open Positions', href: '/portfolio/positions', icon: Activity },
  { label: 'Holdings', href: '/portfolio/holdings', icon: Layers },
  { label: 'Allocation & Risk', href: '/portfolio/allocation', icon: PieChart },
  { label: 'Performance', href: '/portfolio/performance', icon: TrendingUp },
  { label: 'Broker Sync (Read-Only)', href: '/portfolio/orders', icon: ReceiptText },
  { label: 'Risk Events', href: '/portfolio/risk-events', icon: AlertTriangle },
];

export function PortfolioSubNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Portfolio Sections" className="flex flex-wrap items-center gap-2">
      {TABS.map((t) => {
        const Icon = t.icon;
        const active =
          pathname === t.href ||
          (t.href === '/portfolio/positions' && pathname.startsWith('/portfolio/positions/'));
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
