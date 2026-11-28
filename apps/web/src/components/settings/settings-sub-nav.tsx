'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Database, HelpCircle, Info, KeyRound, Link2, ShieldAlert, ShieldCheck, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { label: 'Profile', href: '/settings/profile', icon: User },
  { label: 'Broker Sync', href: '/settings/brokers', icon: Link2 },
  { label: 'Data Sources', href: '/settings/data-sources', icon: Database },
  { label: 'Risk Guardrails', href: '/settings/risk', icon: ShieldAlert },
  { label: 'Security', href: '/settings/security', icon: KeyRound },
  { label: 'Data Permissions', href: '/settings/data-permissions', icon: ShieldCheck },
  { label: 'Help & Support', href: '/support', icon: HelpCircle },
  { label: 'About & Legal', href: '/about', icon: Info },
];

export function SettingsSubNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Settings and Support" className="flex flex-wrap items-center gap-2">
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
