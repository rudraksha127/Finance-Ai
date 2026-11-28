'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function TraderKingLogo({
  compact = false,
  href = '/dashboard',
  className,
}: {
  compact?: boolean;
  href?: string;
  className?: string;
}) {
  const inner = (
    <div className={cn('flex items-center gap-3 select-none', className)}>
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#162235] to-[#0B121E] border border-gold/35 shadow-gold">
        <svg
          viewBox="0 0 40 40"
          className="h-8 w-8"
          aria-hidden="true"
        >
          {/* Metallic Gold Crown */}
          <path
            d="M8 17 L11 9 L16.5 13.5 L20 7 L23.5 13.5 L29 9 L32 17 Z"
            fill="url(#tkGoldGrad)"
            stroke="#FDE68A"
            strokeWidth="0.8"
          />
          <circle cx="11" cy="8.5" r="1.4" fill="#FAD475" />
          <circle cx="20" cy="6.2" r="1.6" fill="#FAD475" />
          <circle cx="29" cy="8.5" r="1.4" fill="#FAD475" />
          {/* 4 Candlesticks under crown */}
          <line x1="12" y1="21" x2="12" y2="33" stroke="#1AD079" strokeWidth="1.3" />
          <rect x="10.4" y="23.5" width="3.2" height="6.5" rx="0.6" fill="#1AD079" />
          <line x1="17.3" y1="19.5" x2="17.3" y2="32.5" stroke="#1AD079" strokeWidth="1.3" />
          <rect x="15.7" y="21.5" width="3.2" height="8" rx="0.6" fill="#1AD079" />
          <line x1="22.7" y1="21" x2="22.7" y2="33" stroke="#F87171" strokeWidth="1.3" />
          <rect x="21.1" y="23" width="3.2" height="6.8" rx="0.6" fill="#F87171" />
          <line x1="28" y1="19" x2="28" y2="32" stroke="#1AD079" strokeWidth="1.3" />
          <rect x="26.4" y="20.8" width="3.2" height="8.5" rx="0.6" fill="#1AD079" />
          <defs>
            <linearGradient id="tkGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#F4B840" />
              <stop offset="100%" stopColor="#CA8A04" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight">
          <span className="font-display text-lg font-extrabold tracking-wide">
            <span className="text-white">TRADER </span>
            <span className="bg-gradient-to-r from-[#FAD475] via-[#F4B840] to-[#DF9B24] bg-clip-text text-transparent">
              KING
            </span>
          </span>
          <span className="text-[11px] font-medium text-slate-400">
            AI-Powered Trading Intelligence
          </span>
        </div>
      )}
    </div>
  );

  if (!href) return inner;
  return (
    <Link href={href} className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-lg">
      {inner}
    </Link>
  );
}
