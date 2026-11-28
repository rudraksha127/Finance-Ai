'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Crosshair,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/providers/auth-provider';

const VALUE_PILLS = [
  { icon: Crosshair, label: 'Find\nOpportunities' },
  { icon: BarChart3, label: 'Analyze\nMarkets' },
  { icon: Zap, label: 'Get\nTrade Signals' },
  { icon: ShieldCheck, label: 'Manage\nRisk' },
  { icon: TrendingUp, label: 'Improve\nPerformance' },
];

export default function SplashScreenPage() {
  const router = useRouter();
  const { demoLogin, isAuthenticated } = useAuth();
  const [loadingDemo, setLoadingDemo] = useState(false);

  const handleDemoLaunch = async () => {
    setLoadingDemo(true);
    try {
      await demoLogin();
      toast.success('Signed into Demo Workspace (Rudraksh)');
      router.push('/dashboard');
    } catch {
      toast.error('Unable to reach backend API; please ensure NestJS API is running on port 4000.');
    } finally {
      setLoadingDemo(false);
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-canvas px-4 py-10 text-center">
      {/* Full-bleed dark mountain + golden bull artwork */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-80"
        style={{ backgroundImage: 'url(/images/hero-bull.jpg)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060A11]/70 via-[#060A11]/50 to-[#060A11]/95"
        aria-hidden="true"
      />

      {/* Top right Skip -> */}
      <div className="absolute right-6 top-6 z-20 flex items-center gap-3">
        {isAuthenticated ? (
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-surface/80 px-4 py-1.5 text-xs font-semibold text-gold-bright hover:bg-gold/15 transition-colors"
          >
            Go to Dashboard <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 hover:text-gold-bright transition-colors"
          >
            Skip <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      {/* Centered Hero */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex max-w-3xl flex-col items-center"
      >
        {/* Crown + Candlesticks emblem */}
        <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-2xl border border-gold/30 bg-[#0A111D]/80 shadow-gold backdrop-blur-md">
          <svg viewBox="0 0 40 40" className="h-14 w-14" aria-hidden="true">
            <path
              d="M8 17 L11 9 L16.5 13.5 L20 7 L23.5 13.5 L29 9 L32 17 Z"
              fill="#F4B840"
              stroke="#FDE68A"
              strokeWidth="0.9"
            />
            <line x1="12" y1="21" x2="12" y2="33" stroke="#1AD079" strokeWidth="1.4" />
            <rect x="10.4" y="23.5" width="3.2" height="6.5" rx="0.6" fill="#1AD079" />
            <line x1="17.3" y1="19.5" x2="17.3" y2="32.5" stroke="#1AD079" strokeWidth="1.4" />
            <rect x="15.7" y="21.5" width="3.2" height="8" rx="0.6" fill="#1AD079" />
            <line x1="22.7" y1="21" x2="22.7" y2="33" stroke="#F87171" strokeWidth="1.4" />
            <rect x="21.1" y="23" width="3.2" height="6.8" rx="0.6" fill="#F87171" />
            <line x1="28" y1="19" x2="28" y2="32" stroke="#1AD079" strokeWidth="1.4" />
            <rect x="26.4" y="20.8" width="3.2" height="8.5" rx="0.6" fill="#1AD079" />
          </svg>
        </div>

        <h1 className="font-display text-4xl font-black tracking-wider sm:text-6xl">
          <span className="text-white">TRADER </span>
          <span className="bg-gradient-to-r from-[#FAD475] via-[#F4B840] to-[#DF9B24] bg-clip-text text-transparent">
            KING
          </span>
        </h1>
        <p className="mt-2 text-base font-medium text-slate-200 sm:text-xl">
          Your AI-Powered <span className="font-semibold text-white">Trading Intelligence</span>
        </p>

        {/* 5 Feature Glass Bar */}
        <div className="mt-7 grid w-full grid-cols-2 gap-2.5 rounded-2xl border border-slate-700/70 bg-[#0A111D]/75 p-4 backdrop-blur-xl sm:grid-cols-5">
          {VALUE_PILLS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex flex-col items-center justify-center gap-2 rounded-xl px-2 py-2 text-center"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="whitespace-pre-line text-xs font-medium leading-tight text-slate-200">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Carousel dots matching splash PNG */}
        <div className="mt-6 flex items-center gap-2" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-gold" />
          <span className="h-2 w-2 rounded-full bg-slate-600" />
          <span className="h-2 w-2 rounded-full bg-slate-600" />
          <span className="h-2 w-2 rounded-full bg-slate-600" />
        </div>

        {/* CTAs */}
        <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/welcome"
            className="tk-gold-cta inline-flex min-w-[220px] items-center justify-center gap-2 rounded-full px-8 py-3.5 text-base font-bold"
          >
            <span>Get Started</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            disabled={loadingDemo}
            onClick={handleDemoLaunch}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-gold/45 bg-[#0D1522]/85 px-6 py-3.5 text-sm font-semibold text-gold-bright hover:bg-gold/15 transition-colors disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {loadingDemo ? 'Entering Demo...' : 'Explore Live Demo'}
          </button>
        </div>

        <p className="mt-5 text-[11px] text-slate-400">
          Decision-support platform (TRADE · WAIT · NO TRADE). Zero autonomous real-money order execution.
        </p>
      </motion.div>
    </main>
  );
}
