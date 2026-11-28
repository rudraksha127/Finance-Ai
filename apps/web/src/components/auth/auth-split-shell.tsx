'use client';

import React from 'react';
import { TraderKingLogo } from '@/components/brand/trader-king-logo';

export function AuthSplitShell({
  headline,
  subheadline,
  badges,
  children,
}: {
  headline?: React.ReactNode;
  subheadline?: string;
  badges: Array<{ icon: React.ReactNode; title: string; subtitle: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas text-slate-100 flex items-center justify-center p-4 lg:p-8">
      {/* Background bull atmosphere */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
        style={{ backgroundImage: 'url(/images/hero-bull.jpg)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060A11]/95 via-[#060A11]/75 to-[#060A11]/95"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 lg:grid-cols-12 items-center">
        {/* Left Visual Story */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <TraderKingLogo href="/" />
            {headline && (
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px] leading-tight">
                {headline}
              </h1>
            )}
            {subheadline && (
              <p className="max-w-md text-sm sm:text-base text-slate-300 leading-relaxed">
                {subheadline}
              </p>
            )}
          </div>

          <div className="relative hidden sm:block overflow-hidden rounded-2xl border border-gold/30 shadow-gold">
            <img
              src="/images/hero-bull.jpg"
              alt="Trader King Golden Bull"
              className="h-60 w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060A11] via-transparent to-transparent" />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {badges.map((badge) => (
              <div
                key={badge.title}
                className="tk-card flex items-start gap-2.5 px-3 py-2.5 border-gold/20"
              >
                <span className="mt-0.5 text-gold shrink-0">{badge.icon}</span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{badge.title}</p>
                  <p className="text-[11px] text-slate-400 truncate">{badge.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Interactive Card */}
        <div className="lg:col-span-6">
          <div className="tk-card-gold p-6 sm:p-8 backdrop-blur-xl">{children}</div>
        </div>
      </div>
    </div>
  );
}
