'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, BookOpen, Lightbulb, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { label: 'Trade Journal', href: '/journal', icon: BookOpen },
  { label: 'AI Post-Trade Review', href: '/journal/ai-review', icon: Sparkles },
  { label: 'Performance Analytics', href: '/journal/analytics', icon: BarChart3 },
  { label: 'Learning & Insights', href: '/journal/insights', icon: Lightbulb },
];

export function JournalSubNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Journal Sections" className="flex flex-wrap items-center gap-2">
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
