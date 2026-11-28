'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { resetPasswordSchema, type ResetPasswordInput } from '@trader-king/contracts';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  RotateCcw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { AuthSplitShell } from '@/components/auth/auth-split-shell';
import { ApiError, apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

function ResetPasswordInner() {
  const router = useRouter();
  const params = useSearchParams();
  const resetToken = params.get('token') || '';

  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      resetToken,
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const pwd = form.watch('newPassword') || '';
  const checks = [
    { label: 'At least 8 characters', ok: pwd.length >= 8 },
    { label: 'One lowercase letter (a-z)', ok: /[a-z]/.test(pwd) },
    { label: 'One uppercase letter (A-Z)', ok: /[A-Z]/.test(pwd) },
    { label: 'One number (0-9) or special character', ok: /[0-9!@#$%^&*]/.test(pwd) },
  ];
  const strengthScore = checks.filter((c) => c.ok).length;

  const onSubmit = async (values: ResetPasswordInput) => {
    setServerError(null);
    try {
      await apiFetch('/auth/reset-password', { method: 'POST', json: values });
      toast.success('Password reset complete! Please sign in.');
      router.push('/login');
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Unable to reset password.');
    }
  };

  return (
    <AuthSplitShell
      headline={
        <>
          Set a New{' '}
          <span className="block bg-gradient-to-r from-[#FAD475] to-[#F4B840] bg-clip-text text-transparent">
            Password
          </span>
        </>
      }
      subheadline="Create a strong and secure password to keep your trading account safe."
      badges={[
        { icon: <ShieldCheck className="h-4 w-4" />, title: 'Stronger Security', subtitle: 'Bcrypt hashed' },
        { icon: <Zap className="h-4 w-4" />, title: 'Account Protection', subtitle: 'Immediate activation' },
        { icon: <Lock className="h-4 w-4" />, title: 'Trade Confidently', subtitle: 'Protected workspace' },
      ]}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Link href="/forgot-password" className="text-slate-300 hover:text-white" aria-label="Back">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h2 className="font-display text-xl font-bold text-white">Reset Password</h2>
        </div>
        <span className="text-xs text-slate-300">Step 3 of 3</span>
      </div>

      {/* Stepper */}
      <div className="mt-4 flex items-center justify-between px-4 text-xs">
        {[
          { label: 'Verify Account', done: true },
          { label: 'Check OTP', done: true },
          { label: 'Reset Password', active: true },
        ].map((step, i) => (
          <React.Fragment key={step.label}>
            <div className="flex flex-col items-center gap-1">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold text-[#0B0F17] font-bold">
                {step.done ? <Check className="h-4 w-4" /> : '3'}
              </span>
              <span className={step.active ? 'text-gold font-semibold' : 'text-slate-300'}>
                {step.label}
              </span>
            </div>
            {i < 2 && <div className="h-0.5 flex-1 mx-2 bg-gold/70" />}
          </React.Fragment>
        ))}
      </div>

      <div className="mt-5 flex flex-col items-center text-center">
        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-gold">
          <RotateCcw className="h-6 w-6" />
        </div>
        <h3 className="font-display text-xl font-bold text-white">Create a New Password</h3>
        <p className="text-xs text-slate-400">Set a strong password for your Trader King account.</p>
      </div>

      {serverError && (
        <div role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-2 text-xs text-red-200">
          {serverError}
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-5 space-y-3.5">
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type={showPwd ? 'text' : 'password'}
            placeholder="New Password"
            {...form.register('newPassword')}
            className="w-full rounded-xl border border-slate-700 bg-surface-input py-3 pl-10 pr-10 text-sm text-white placeholder:text-slate-400 focus:border-gold focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPwd((v) => !v)}
            className="absolute right-3 top-3 text-slate-400 hover:text-white"
          >
            {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type={showConfirm ? 'text' : 'password'}
            placeholder="Confirm New Password"
            {...form.register('confirmNewPassword')}
            className="w-full rounded-xl border border-slate-700 bg-surface-input py-3 pl-10 pr-10 text-sm text-white placeholder:text-slate-400 focus:border-gold focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            className="absolute right-3 top-3 text-slate-400 hover:text-white"
          >
            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {/* Password Strength 4-segment bar */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-xs text-slate-300">
            Password Strength:{' '}
            <strong className={strengthScore === 4 ? 'text-signal-trade' : 'text-gold'}>
              {strengthScore === 4 ? 'Strong' : strengthScore >= 2 ? 'Moderate' : 'Weak'}
            </strong>
          </span>
          <div className="grid grid-cols-4 gap-1.5 flex-1 max-w-[200px]">
            {[1, 2, 3, 4].map((seg) => (
              <span
                key={seg}
                className={cn(
                  'h-1.5 rounded-full transition-colors',
                  seg <= strengthScore ? 'bg-signal-trade' : 'bg-slate-700',
                )}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-3 text-xs">
          {checks.map((c) => (
            <div key={c.label} className="flex items-center gap-2">
              <CheckCircle2
                className={cn('h-3.5 w-3.5 shrink-0', c.ok ? 'text-signal-trade' : 'text-slate-500')}
              />
              <span className={c.ok ? 'text-slate-200' : 'text-slate-400'}>{c.label}</span>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="tk-gold-cta flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold disabled:opacity-60"
        >
          <span>{form.formState.isSubmitting ? 'Resetting...' : 'Reset Password'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </AuthSplitShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <ResetPasswordInner />
    </Suspense>
  );
}
