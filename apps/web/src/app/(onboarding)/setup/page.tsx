'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  Crosshair,
  Globe,
  Layers,
  Shield,
  Target,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import type { OnboardingInput } from '@trader-king/contracts';
import { TraderKingLogo } from '@/components/brand/trader-king-logo';
import { useAuth } from '@/components/providers/auth-provider';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

const MARKET_OPTIONS = [
  { id: 'NSE' as const, label: 'NSE', sub: '(Equity, F&O)' },
  { id: 'BSE' as const, label: 'BSE', sub: '(Equity, F&O)' },
  { id: 'MCX' as const, label: 'MCX', sub: '(Commodities)' },
  { id: 'GLOBAL' as const, label: 'Global', sub: '(Indices, Stocks)' },
];

const STYLE_OPTIONS = [
  { id: 'INTRADAY' as const, label: 'Intraday', sub: '(Same day)' },
  { id: 'SWING' as const, label: 'Swing', sub: '(Days – Weeks)' },
  { id: 'POSITIONAL' as const, label: 'Positional', sub: '(Weeks – Months)' },
  { id: 'INVESTMENT' as const, label: 'Investment', sub: '(Long term)' },
];

const TIMEFRAME_OPTIONS = [
  { id: '1m' as const, label: '1 Minute' },
  { id: '5m' as const, label: '5 Minute' },
  { id: '15m' as const, label: '15 Minute' },
  { id: '30m' as const, label: '30 Minute' },
  { id: '1h' as const, label: '1 Hour' },
  { id: '1D' as const, label: 'Daily' },
  { id: '1W' as const, label: 'Weekly' },
  { id: '1M' as const, label: 'Monthly' },
];

const RISK_OPTIONS = [
  { id: 'CONSERVATIVE' as const, title: 'Conservative', sub: 'Lower risk, steady returns' },
  { id: 'MODERATE' as const, title: 'Moderate', sub: 'Balanced risk and returns' },
  { id: 'AGGRESSIVE' as const, title: 'Aggressive', sub: 'Higher risk, higher potential returns' },
];

const GOAL_OPTIONS = [
  { id: 'REGULAR_INCOME' as const, label: 'Regular Trading Income' },
  { id: 'CAPITAL_GROWTH' as const, label: 'Capital Growth (Medium–Long Term)' },
  { id: 'LEARN_IMPROVE' as const, label: 'Learn & Improve My Trading' },
  { id: 'ALL' as const, label: 'All of the Above' },
];

export default function InitialSetupWizardPage() {
  const router = useRouter();
  const { refreshSession } = useAuth();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [state, setState] = useState<OnboardingInput>({
    step: 1,
    markets: ['NSE'],
    tradingStyle: 'INTRADAY',
    preferredTimeframes: ['5m', '15m', '1D'],
    riskAppetite: 'MODERATE',
    tradingGoal: 'REGULAR_INCOME',
    segments: ['EQUITY', 'INDEX_FO'],
    notificationsEnabled: true,
    defaultCapitalInr: 500000,
    maxRiskPerTradePct: 1.5,
    completed: false,
  });

  const toggleMarket = (m: 'NSE' | 'BSE' | 'MCX' | 'GLOBAL') => {
    setState((prev) => {
      const exists = prev.markets.includes(m);
      const next = exists ? prev.markets.filter((x) => x !== m) : [...prev.markets, m];
      return { ...prev, markets: next.length > 0 ? next : [m] };
    });
  };

  const toggleTf = (tf: OnboardingInput['preferredTimeframes'][number]) => {
    setState((prev) => {
      const exists = prev.preferredTimeframes.includes(tf);
      const next = exists
        ? prev.preferredTimeframes.filter((x) => x !== tf)
        : [...prev.preferredTimeframes, tf];
      return { ...prev, preferredTimeframes: next.length > 0 ? next : [tf] };
    });
  };

  const toggleSegment = (seg: 'EQUITY' | 'INDEX_FO' | 'STOCK_FO' | 'COMMODITIES') => {
    setState((prev) => {
      const exists = prev.segments.includes(seg);
      const next = exists ? prev.segments.filter((x) => x !== seg) : [...prev.segments, seg];
      return { ...prev, segments: next.length > 0 ? next : [seg] };
    });
  };

  const handleSaveStep = async (completeWizard: boolean) => {
    setSaving(true);
    try {
      await apiFetch('/onboarding', {
        method: 'PUT',
        json: { ...state, step, completed: completeWizard },
      });
      if (completeWizard) {
        await refreshSession();
        toast.success('Trading profile saved! Welcome to Trader King.');
        router.push('/dashboard');
      } else {
        setStep((s) => Math.min(4, s + 1));
      }
    } catch {
      if (completeWizard) {
        router.push('/dashboard');
      } else {
        setStep((s) => Math.min(4, s + 1));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-slate-100 p-4 lg:p-8 flex items-center justify-center">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Profile Pitch */}
        <div className="lg:col-span-4 space-y-5">
          <TraderKingLogo href="/" />
          <div>
            <h1 className="font-display text-3xl font-extrabold italic text-white leading-tight">
              Set Up Your{' '}
              <span className="block bg-gradient-to-r from-[#FAD475] to-[#F4B840] bg-clip-text text-transparent">
                Trading Profile
              </span>
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              A quick setup to personalize Trader King for your trading style, goals and risk preference.
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl border border-gold/30 shadow-gold">
            <img src="/images/hero-bull.jpg" alt="Trader King Bull" className="h-48 w-full object-cover" />
          </div>
          <div className="tk-card p-4 space-y-2.5 text-xs text-slate-200">
            <div className="flex items-center gap-2.5"><Crosshair className="h-4 w-4 text-gold" /> Personalized Opportunities</div>
            <div className="flex items-center gap-2.5"><BarChart3 className="h-4 w-4 text-gold" /> Relevant Market Insights</div>
            <div className="flex items-center gap-2.5"><Shield className="h-4 w-4 text-gold" /> Risk-Aligned Trade Suggestions</div>
            <div className="flex items-center gap-2.5"><Zap className="h-4 w-4 text-gold" /> Better Trading Performance</div>
          </div>
        </div>

        {/* Right 4-Step Wizard Card */}
        <div className="lg:col-span-8 tk-card-gold p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => (step > 1 ? setStep(step - 1) : router.push('/dashboard'))}
                className="text-slate-300 hover:text-white"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h2 className="font-display text-xl font-bold text-white">Initial Setup</h2>
                <p className="text-xs text-slate-400">Personalize Your Trading Experience</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-slate-300">Step {step} of 4</span>
          </div>

          {/* Stepper */}
          <div className="mt-5 flex items-center justify-between px-2 text-xs">
            {[
              { n: 1, label: 'Trading Profile' },
              { n: 2, label: 'Markets & Segments' },
              { n: 3, label: 'Preferences' },
              { n: 4, label: 'Review' },
            ].map((item, idx) => (
              <React.Fragment key={item.n}>
                <button
                  type="button"
                  onClick={() => setStep(item.n)}
                  className="flex flex-col items-center gap-1"
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full font-bold border',
                      step === item.n
                        ? 'bg-gold text-[#0B0F17] border-gold shadow-gold'
                        : step > item.n
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                          : 'bg-surface text-slate-400 border-slate-700',
                    )}
                  >
                    {step > item.n ? <Check className="h-3.5 w-3.5" /> : item.n}
                  </span>
                  <span className={step === item.n ? 'text-gold font-semibold' : 'text-slate-400'}>
                    {item.label}
                  </span>
                </button>
                {idx < 3 && <div className="h-px flex-1 mx-2 bg-slate-700" />}
              </React.Fragment>
            ))}
          </div>

          {step === 1 && (
            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-5">
                {/* Markets */}
                <div className="tk-card p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Layers className="h-4 w-4 text-gold" /> Select Markets
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {MARKET_OPTIONS.map((m) => {
                      const active = state.markets.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleMarket(m.id)}
                          className={cn(
                            'rounded-xl border p-2.5 text-center transition-all',
                            active
                              ? 'border-gold bg-gold/10 text-white shadow-gold'
                              : 'border-slate-700 bg-surface-input text-slate-300',
                          )}
                        >
                          <Globe className="mx-auto h-4 w-4 text-gold mb-1" />
                          <div className="text-xs font-bold">{m.label}</div>
                          <div className="text-[10px] text-slate-400">{m.sub}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Trading Style */}
                <div className="tk-card p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Zap className="h-4 w-4 text-gold" /> Your Trading Style
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {STYLE_OPTIONS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setState({ ...state, tradingStyle: s.id })}
                        className={cn(
                          'rounded-xl border p-2.5 text-center transition-all',
                          state.tradingStyle === s.id
                            ? 'border-gold bg-gold/10 text-white shadow-gold'
                            : 'border-slate-700 bg-surface-input text-slate-300',
                        )}
                      >
                        <div className="text-xs font-bold">{s.label}</div>
                        <div className="text-[10px] text-slate-400">{s.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preferred Timeframes */}
                <div className="tk-card p-4 space-y-3">
                  <div className="text-sm font-bold text-white">Preferred Timeframes</div>
                  <div className="flex flex-wrap gap-2">
                    {TIMEFRAME_OPTIONS.map((tf) => {
                      const active = state.preferredTimeframes.includes(tf.id);
                      return (
                        <button
                          key={tf.id}
                          type="button"
                          onClick={() => toggleTf(tf.id)}
                          className={cn(
                            'rounded-lg border px-3 py-1.5 text-xs font-medium transition-all',
                            active
                              ? 'border-gold bg-gold/15 text-gold-bright'
                              : 'border-slate-700 bg-surface-input text-slate-300',
                          )}
                        >
                          {tf.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Risk & Goal */}
              <div className="lg:col-span-5 space-y-5">
                <div className="tk-card p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Shield className="h-4 w-4 text-gold" /> Your Risk Appetite
                  </div>
                  {RISK_OPTIONS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setState({ ...state, riskAppetite: r.id })}
                      className={cn(
                        'w-full rounded-xl border px-3.5 py-2.5 text-left transition-all',
                        state.riskAppetite === r.id
                          ? 'border-gold bg-gold/10 text-white'
                          : 'border-slate-800 bg-surface-input text-slate-300',
                      )}
                    >
                      <div className="text-xs font-bold">{r.title}</div>
                      <div className="text-[11px] text-slate-400">{r.sub}</div>
                    </button>
                  ))}
                </div>

                <div className="tk-card p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Target className="h-4 w-4 text-gold" /> Your Trading Goal
                  </div>
                  {GOAL_OPTIONS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setState({ ...state, tradingGoal: g.id })}
                      className={cn(
                        'w-full rounded-xl border px-3.5 py-2 text-left text-xs transition-all',
                        state.tradingGoal === g.id
                          ? 'border-gold bg-gold/10 text-gold-bright font-semibold'
                          : 'border-slate-800 bg-surface-input text-slate-300',
                      )}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="mt-6 space-y-4">
              <h3 className="font-display text-base font-bold text-white">Active Trading Segments</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(
                  [
                    { id: 'EQUITY', title: 'Cash Equity', desc: 'Large, mid, and small-cap stocks' },
                    { id: 'INDEX_FO', title: 'Index F&O', desc: 'NIFTY 50 & BANKNIFTY derivatives context' },
                    { id: 'STOCK_FO', title: 'Stock F&O', desc: 'High-OI liquid equity futures & options' },
                    { id: 'COMMODITIES', title: 'Commodities (MCX)', desc: 'Gold, Silver, Crude Oil & Natural Gas' },
                  ] as const
                ).map((seg) => {
                  const active = state.segments.includes(seg.id);
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => toggleSegment(seg.id)}
                      className={cn(
                        'rounded-xl border p-4 text-left transition-all',
                        active ? 'border-gold bg-gold/10' : 'border-slate-800 bg-surface-input',
                      )}
                    >
                      <div className="font-semibold text-sm text-white">{seg.title}</div>
                      <div className="text-xs text-slate-400 mt-1">{seg.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="tk-card p-4 space-y-2">
                <label className="text-xs font-semibold text-slate-300">
                  Allocated Trading Capital (₹ INR)
                </label>
                <input
                  type="number"
                  value={state.defaultCapitalInr}
                  onChange={(e) =>
                    setState({ ...state, defaultCapitalInr: Number(e.target.value) || 100000 })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2.5 font-mono text-sm text-white"
                />
              </div>
              <div className="tk-card p-4 space-y-2">
                <label className="text-xs font-semibold text-slate-300">
                  Max Risk Per Trade (%)
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="0.25"
                  max="5"
                  value={state.maxRiskPerTradePct}
                  onChange={(e) =>
                    setState({ ...state, maxRiskPerTradePct: Number(e.target.value) || 1 })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-surface-input px-3 py-2.5 font-mono text-sm text-white"
                />
              </div>
              <label className="sm:col-span-2 tk-card flex items-center justify-between p-4 cursor-pointer">
                <div>
                  <div className="text-sm font-semibold text-white">Real-Time Setup &amp; Risk Alerts</div>
                  <div className="text-xs text-slate-400">Receive WebSocket notifications when AI setups or stop levels trigger.</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.notificationsEnabled}
                  onChange={(e) => setState({ ...state, notificationsEnabled: e.target.checked })}
                  className="h-5 w-5 rounded border-slate-600 text-gold"
                />
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="mt-6 tk-card p-5 space-y-3 text-sm">
              <h3 className="font-display text-base font-bold text-gold-bright">Review Your Configuration</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div><span className="text-slate-400">Markets:</span> <strong className="text-white">{state.markets.join(', ')}</strong></div>
                <div><span className="text-slate-400">Style:</span> <strong className="text-white">{state.tradingStyle}</strong></div>
                <div><span className="text-slate-400">Risk Appetite:</span> <strong className="text-white">{state.riskAppetite}</strong></div>
                <div><span className="text-slate-400">Timeframes:</span> <strong className="text-white">{state.preferredTimeframes.join(', ')}</strong></div>
                <div><span className="text-slate-400">Capital:</span> <strong className="font-mono text-white">₹{state.defaultCapitalInr.toLocaleString('en-IN')}</strong></div>
                <div><span className="text-slate-400">Max Risk/Trade:</span> <strong className="font-mono text-white">{state.maxRiskPerTradePct}%</strong></div>
              </div>
              <p className="text-xs text-slate-400 border-t border-slate-800 pt-3">
                Note: Trader King provides decision support only. No autonomous real-money broker orders are ever placed.
              </p>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="text-xs font-medium text-slate-400 hover:text-white"
            >
              Skip for now
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveStep(step === 4)}
              className="tk-gold-cta inline-flex items-center gap-2 rounded-full px-8 py-3 text-sm font-bold disabled:opacity-60"
            >
              <span>{step === 4 ? 'Finish & Launch Dashboard' : 'Save & Continue'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
