'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BarChart3,
  Check,
  Crosshair,
  ShieldCheck,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { TraderKingLogo } from '@/components/brand/trader-king-logo';
import { cn } from '@/lib/utils';

const SLIDES = [
  {
    step: 1,
    stepLabel: 'Welcome',
    title: 'Your AI Trading Co-Pilot',
    subtitle: 'Scan · Analyze · Suggest — Trade with Intelligence, Not Guesswork.',
    cta: 'Next: Personalize',
    cards: [
      {
        icon: Crosshair,
        title: 'Find Trade Opportunities',
        desc: 'AI scans NSE & global markets and spots structured setups.',
        tag: '2,500+ symbols',
      },
      {
        icon: BarChart3,
        title: 'Deep Market Analysis',
        desc: 'Technical, fundamental, news & market breadth in one view.',
        tag: 'Multi-factor',
      },
      {
        icon: Zap,
        title: 'Get Clear Trade Signals',
        desc: 'TRADE · WAIT · NO TRADE with entry, target & stop-loss.',
        badges: ['TRADE', 'WAIT', 'NO TRADE'],
      },
      {
        icon: ShieldCheck,
        title: 'Manage Risk Smartly',
        desc: 'Position sizing, exposure guardrails & real-time alerts.',
        tag: 'Manual Control',
      },
      {
        icon: TrendingUp,
        title: 'Track & Improve',
        desc: 'Trade journal, performance analytics & continuous learning.',
        tag: 'Post-Trade AI',
      },
    ],
  },
  {
    step: 2,
    stepLabel: 'Personalize',
    title: 'Tailored to Your Risk & Style',
    subtitle: 'Intraday, Swing, Positional, or Long-Term — Trader King adapts.',
    cta: 'Next: Markets',
    cards: [
      {
        icon: Zap,
        title: 'Style-Aware Horizon Forecasts',
        desc: 'See 5m, 10m, 15m, and 30m probability-weighted scenarios.',
        tag: '4 Horizons',
      },
      {
        icon: ShieldCheck,
        title: 'Enforced Capital Guardrails',
        desc: 'Automatic risk warnings when risk/reward drops below threshold.',
        tag: 'R:R Validation',
      },
      {
        icon: BarChart3,
        title: 'Multi-Philosophy Financial Model',
        desc: 'Synthesizes trend, mean reversion, and quality schools.',
        tag: 'MPFM Engine',
      },
    ],
  },
  {
    step: 3,
    stepLabel: 'Markets',
    title: 'Full Market & Derivative Context',
    subtitle: 'Indian equities, global indices, breadth, movers & macro events.',
    cta: 'Next: Get Started',
    cards: [
      {
        icon: Crosshair,
        title: 'NIFTY, BANKNIFTY & Global Indices',
        desc: 'Track domestic breadth alongside S&P 500, NASDAQ, and macro prints.',
        tag: 'Global Pulse',
      },
      {
        icon: TrendingUp,
        title: 'Watchlists, Screener & Options Chain',
        desc: 'Organize up to 20 watchlists with automated ±3% alert rules.',
        tag: '69 Screens',
      },
    ],
  },
];

export default function WelcomeOnboardingPage() {
  const router = useRouter();
  const [slideIdx, setSlideIdx] = useState(0);
  const current = SLIDES[slideIdx]!;

  const handleNext = () => {
    if (slideIdx < SLIDES.length - 1) {
      setSlideIdx((i) => i + 1);
    } else {
      router.push('/login');
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas text-slate-100">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-40"
        style={{ backgroundImage: 'url(/images/hero-bull.jpg)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060A11]/85 via-[#060A11]/75 to-[#060A11]/95"
        aria-hidden="true"
      />

      {/* Top Stepper Bar */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-5 lg:px-8">
        <TraderKingLogo href="/" />

        <nav aria-label="Onboarding Steps" className="hidden md:flex items-center gap-3">
          {['Welcome', 'Personalize', 'Markets', 'Get Started'].map((label, idx) => {
            const num = idx + 1;
            const active = num === slideIdx + 1;
            const done = num < slideIdx + 1;
            return (
              <React.Fragment key={label}>
                <button
                  type="button"
                  onClick={() => idx < SLIDES.length && setSlideIdx(idx)}
                  className="flex flex-col items-center gap-1"
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold border transition-colors',
                      active
                        ? 'bg-gold text-[#0B0F17] border-gold shadow-gold'
                        : done
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                          : 'bg-surface text-slate-400 border-slate-700',
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : num}
                  </span>
                  <span className={cn('text-[11px]', active ? 'text-gold font-semibold' : 'text-slate-400')}>
                    {label}
                  </span>
                </button>
                {idx < 3 && <div className="h-px w-10 bg-slate-700" />}
              </React.Fragment>
            );
          })}
        </nav>

        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-gold-bright"
        >
          Skip <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-12 lg:px-8 items-center">
        <div className="lg:col-span-5 space-y-5">
          <h1 className="font-display text-3xl font-extrabold italic tracking-tight text-white sm:text-5xl leading-tight">
            {current.title.split('Co-Pilot').length > 1 ? (
              <>
                Your AI Trading{' '}
                <span className="bg-gradient-to-r from-[#FAD475] to-[#F4B840] bg-clip-text text-transparent">
                  Co-Pilot
                </span>
              </>
            ) : (
              current.title
            )}
          </h1>
          <p className="text-sm sm:text-base text-slate-300">{current.subtitle}</p>
          <div className="overflow-hidden rounded-2xl border border-gold/30 shadow-gold">
            <img
              src="/images/hero-bull.jpg"
              alt="Trader King Golden Bull"
              className="h-64 w-full object-cover object-center"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {current.cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="tk-card flex items-center justify-between gap-4 px-5 py-4 hover:border-gold/40 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold/35 bg-gold/10 text-gold">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-sm sm:text-base font-bold text-white">
                      {card.title}
                    </h2>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-400">{card.desc}</p>
                  </div>
                </div>
                {'badges' in card && card.badges ? (
                  <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                    <span className="rounded-full bg-[#0C2A1F] border border-[#1AD079]/40 px-2.5 py-0.5 text-[10px] font-bold text-[#1AD079]">
                      TRADE
                    </span>
                    <span className="rounded-full bg-[#2A210D] border border-[#F4B840]/40 px-2.5 py-0.5 text-[10px] font-bold text-[#F4B840]">
                      WAIT
                    </span>
                    <span className="rounded-full bg-[#2D1217] border border-[#F87171]/40 px-2.5 py-0.5 text-[10px] font-bold text-[#F87171]">
                      NO TRADE
                    </span>
                  </div>
                ) : (
                  <span className="hidden sm:inline-flex shrink-0 rounded-full border border-slate-700 bg-surface-elevated px-3 py-1 text-[11px] font-medium text-gold-bright">
                    {card.tag}
                  </span>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
            <div className="flex items-center gap-2">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={cn(
                    'h-2.5 rounded-full transition-all',
                    idx === slideIdx ? 'w-7 bg-gold' : 'w-2.5 bg-slate-600',
                  )}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="tk-gold-cta inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold"
            >
              <span>{current.cta}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
