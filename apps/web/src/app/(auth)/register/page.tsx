'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { registerSchema, type RegisterInput } from '@trader-king/contracts';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Crosshair,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { AuthSplitShell } from '@/components/auth/auth-split-shell';
import { ApiError, apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

const EXPERIENCE_CARDS = [
  { id: 'NEW', title: 'New to Trading', sub: '' },
  { id: 'BEGINNER', title: 'Beginner', sub: '(0 – 1 year)' },
  { id: 'INTERMEDIATE', title: 'Intermediate', sub: '(1 – 3 years)' },
  { id: 'PROFESSIONAL', title: 'Professional', sub: '(3+ years)' },
] as const;

const STYLE_CARDS = [
  { id: 'INTRADAY', label: 'Intraday' },
  { id: 'SWING', label: 'Swing' },
  { id: 'POSITIONAL', label: 'Positional' },
  { id: 'INVESTMENT', label: 'Investment' },
] as const;

export default function RegisterPage() {
  const router = useRouter();
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      mobileCountryCode: '+91',
      mobileNumber: '',
      password: '',
      confirmPassword: '',
      experience: 'NEW',
      tradingStyle: 'INTRADAY',
      acceptedTerms: true,
    },
  });

  const experience = form.watch('experience');
  const tradingStyle = form.watch('tradingStyle');

  const onSubmit = async (values: RegisterInput) => {
    setServerError(null);
    try {
      const res = await apiFetch<{
        identifier: string;
        demoOtpCode?: string;
        message: string;
      }>('/auth/register', {
        method: 'POST',
        json: values,
      });
      toast.success('Account created! Enter the 6-digit verification code.');
      const params = new URLSearchParams({
        identifier: res.identifier,
        purpose: 'REGISTER',
        ...(res.demoOtpCode ? { demoOtp: res.demoOtpCode } : {}),
      });
      router.push(`/verify?${params.toString()}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError('Registration failed. Please verify backend API connectivity.');
      }
    }
  };

  return (
    <AuthSplitShell
      headline={
        <>
          Create Your{' '}
          <span className="block bg-gradient-to-r from-[#FAD475] to-[#F4B840] bg-clip-text text-transparent">
            Trader King Account
          </span>
        </>
      }
      subheadline="Get AI trade opportunities, deep analysis, risk tools and a smarter trading edge."
      badges={[
        { icon: <Crosshair className="h-4 w-4" />, title: 'AI Trade Signals', subtitle: 'Structured setups' },
        { icon: <BarChart3 className="h-4 w-4" />, title: 'Multi-Market', subtitle: 'NSE · BSE · Global' },
        { icon: <ShieldCheck className="h-4 w-4" />, title: 'Risk & Position', subtitle: 'Calculator & SL' },
      ]}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Link href="/login" className="text-slate-300 hover:text-white" aria-label="Back to login">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h2 className="font-display text-xl font-bold text-white">Create Account</h2>
        </div>
        <div className="text-right">
          <span className="text-xs font-medium text-slate-300">Step 1 of 3</span>
          <div className="mt-1 flex items-center gap-1">
            <span className="h-1 w-10 rounded-full bg-gold" />
            <span className="h-1 w-10 rounded-full bg-slate-700" />
            <span className="h-1 w-10 rounded-full bg-slate-700" />
          </div>
        </div>
      </div>

      {serverError && (
        <div role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-2 text-xs text-red-200">
          {serverError}
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-5 space-y-3.5">
        <div>
          <label htmlFor="fullName" className="mb-1 block text-xs font-medium text-slate-300">
            Full Name
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              id="fullName"
              placeholder="Enter your full name"
              {...form.register('fullName')}
              className="w-full rounded-xl border border-slate-700/80 bg-surface-input py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-gold focus:outline-none"
            />
          </div>
          {form.formState.errors.fullName && (
            <p className="mt-1 text-xs text-signal-notrade">{form.formState.errors.fullName.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="mb-1 block text-xs font-medium text-slate-300">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                {...form.register('email')}
                className="w-full rounded-xl border border-slate-700/80 bg-surface-input py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-gold focus:outline-none"
              />
            </div>
            {form.formState.errors.email && (
              <p className="mt-1 text-xs text-signal-notrade">{form.formState.errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="mobileNumber" className="mb-1 block text-xs font-medium text-slate-300">
              Mobile Number
            </label>
            <div className="flex items-center rounded-xl border border-slate-700/80 bg-surface-input focus-within:border-gold">
              <Phone className="ml-3 h-4 w-4 text-slate-400 shrink-0" />
              <span className="px-2 text-xs text-slate-300 border-r border-slate-700">+91</span>
              <input
                id="mobileNumber"
                placeholder="Enter 10-digit number"
                {...form.register('mobileNumber')}
                className="w-full bg-transparent py-2.5 px-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
            </div>
            {form.formState.errors.mobileNumber && (
              <p className="mt-1 text-xs text-signal-notrade">{form.formState.errors.mobileNumber.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-password" className="mb-1 block text-xs font-medium text-slate-300">
              Create Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="reg-password"
                type={showPwd ? 'text' : 'password'}
                placeholder="Strong password"
                {...form.register('password')}
                className="w-full rounded-xl border border-slate-700/80 bg-surface-input py-2.5 pl-9 pr-9 text-sm text-white placeholder:text-slate-500 focus:border-gold focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {form.formState.errors.password && (
              <p className="mt-1 text-xs text-signal-notrade">{form.formState.errors.password.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="mb-1 block text-xs font-medium text-slate-300">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="reg-confirm"
                type={showConfirm ? 'text' : 'password'}
                placeholder="Re-enter password"
                {...form.register('confirmPassword')}
                className="w-full rounded-xl border border-slate-700/80 bg-surface-input py-2.5 pl-9 pr-9 text-sm text-white placeholder:text-slate-500 focus:border-gold focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label="Toggle confirm password visibility"
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {form.formState.errors.confirmPassword && (
              <p className="mt-1 text-xs text-signal-notrade">
                {form.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        {/* Trading Experience */}
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-200">Trading Experience</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {EXPERIENCE_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => form.setValue('experience', card.id)}
                className={cn(
                  'rounded-xl border px-2.5 py-2 text-left text-xs transition-all',
                  experience === card.id
                    ? 'border-gold bg-gold/10 text-white shadow-gold'
                    : 'border-slate-700/80 bg-surface-input text-slate-300 hover:border-slate-600',
                )}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  <GraduationCap className="h-3.5 w-3.5 text-gold shrink-0" />
                  <span className="truncate">{card.title}</span>
                </div>
                {card.sub && <p className="mt-0.5 text-[10px] text-slate-400">{card.sub}</p>}
              </button>
            ))}
          </div>
        </div>

        {/* Primary Trading Style */}
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-200">
            Primary Trading Style <span className="text-slate-400">(You can change later)</span>
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STYLE_CARDS.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => form.setValue('tradingStyle', style.id)}
                className={cn(
                  'rounded-xl border px-3 py-2 text-center text-xs font-semibold transition-all',
                  tradingStyle === style.id
                    ? 'border-gold bg-gold/10 text-gold-bright shadow-gold'
                    : 'border-slate-700/80 bg-surface-input text-slate-300 hover:border-slate-600',
                )}
              >
                {style.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
          <input
            type="checkbox"
            {...form.register('acceptedTerms')}
            className="h-4 w-4 rounded border-slate-600 bg-surface-input text-gold"
          />
          <span>
            I agree to the{' '}
            <Link href="/about" className="text-gold underline">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/about" className="text-gold underline">
              Privacy Policy
            </Link>
          </span>
        </label>

        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="tk-gold-cta flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold disabled:opacity-60"
        >
          <span>{form.formState.isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-slate-400">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-gold underline">
          Login
        </Link>
      </p>
    </AuthSplitShell>
  );
}
