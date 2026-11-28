'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { TraderKingLogo } from '@/components/brand/trader-king-logo';

export function SystemStatusCard({
  code,
  title,
  description,
  icon,
  primaryHref = '/dashboard',
  primaryLabel = 'Return to Dashboard',
}: {
  code: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  primaryHref?: string;
  primaryLabel?: string;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center text-slate-100">
      <div className="mb-6">
        <TraderKingLogo href="/" />
      </div>
      <div className="tk-card-gold max-w-md w-full p-8 space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-gold">
          {icon}
        </div>
        <div className="font-mono text-xs font-bold uppercase tracking-widest text-gold">{code}</div>
        <h1 className="font-display text-2xl font-extrabold text-white">{title}</h1>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{description}</p>
        <div className="pt-2">
          <Link
            href={primaryHref}
            className="tk-gold-cta inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{primaryLabel}</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
