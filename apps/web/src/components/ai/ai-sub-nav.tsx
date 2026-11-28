'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Filter, Globe, Newspaper, Sparkles, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { label: 'AI Scanner', href: '/ai/scanner', icon: Sparkles },
  { label: 'Top Opportunities', href: '/ai/opportunities', icon: Target },
  { label: 'Universe Selection', href: '/ai/scanner/universe', icon: Globe },
  { label: 'Scanner Filters', href: '/ai/scanner/filters', icon: Filter },
  { label: 'AI News Impact', href: '/ai/news-impact', icon: Newspaper },
];

export function AiSubNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="AI Scanner Sections" className="flex flex-wrap items-center gap-2">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = pathname === tab.href;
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
            <Icon className="h-3.5 w-3.5" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
