'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@trader-king/contracts';
import { ArrowLeft, ArrowRight, Lock, Mail, ShieldCheck, Unlock, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { AuthSplitShell } from '@/components/auth/auth-split-shell';
import { ApiError, apiFetch } from '@/lib/api-client';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: '' },
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    setServerError(null);
    try {
      const res = await apiFetch<{ demoOtpCode?: string; message: string }>(
        '/auth/forgot-password',
        { method: 'POST', json: values },
      );
      toast.success('Verification code prepared.');
      const q = new URLSearchParams({
        identifier: values.identifier,
        purpose: 'PASSWORD_RESET',
        ...(res.demoOtpCode ? { demoOtp: res.demoOtpCode } : {}),
      });
      router.push(`/verify?${q.toString()}`);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Unable to initiate recovery.');
    }
  };

  return (
    <AuthSplitShell
      headline={
        <>
          Forgot Your{' '}
          <span className="block bg-gradient-to-r from-[#FAD475] to-[#F4B840] bg-clip-text text-transparent">
            Password?
          </span>
        </>
      }
      subheadline="No worries! Verify your account and set a new password in a few seconds."
      badges={[
        { icon: <ShieldCheck className="h-4 w-4" />, title: 'Secure Recovery', subtitle: 'Verified OTP flow' },
        { icon: <Zap className="h-4 w-4" />, title: 'Quick & Easy', subtitle: '3-step recovery' },
        { icon: <Lock className="h-4 w-4" />, title: 'Account Safe', subtitle: 'Sessions protected' },
      ]}
    >
      <div className="flex items-center gap-3">
        <Link href="/login" className="text-slate-300 hover:text-white" aria-label="Back to login">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h2 className="font-display text-xl font-bold text-white">Forgot Password</h2>
      </div>

      {/* 3-Step Recovery Progress */}
      <div className="mt-5 flex items-center justify-between px-4 text-xs">
        {[
          { num: 1, label: 'Verify Account', active: true },
          { num: 2, label: 'Check OTP', active: false },
          { num: 3, label: 'Reset Password', active: false },
        ].map((step, i) => (
          <React.Fragment key={step.num}>
            <div className="flex flex-col items-center gap-1">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full font-bold border ${
                  step.active
                    ? 'bg-gold text-[#0B0F17] border-gold shadow-gold'
                    : 'bg-surface text-slate-400 border-slate-700'
                }`}
              >
                {step.num}
              </span>
              <span className={step.active ? 'text-gold font-semibold' : 'text-slate-400'}>
                {step.label}
              </span>
            </div>
            {i < 2 && <div className="h-px flex-1 mx-2 bg-slate-700" />}
          </React.Fragment>
        ))}
      </div>

      <div className="mt-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-gold shadow-gold">
          <Unlock className="h-7 w-7" />
        </div>
        <h3 className="font-display text-2xl font-bold text-white">Verify Your Account</h3>
        <p className="mt-1 max-w-sm text-xs text-slate-400">
          Enter your registered email or mobile number to receive a password reset code.
        </p>
      </div>

      {serverError && (
        <div role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-2 text-xs text-red-200">
          {serverError}
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Email or Mobile Number"
            {...form.register('identifier')}
            className="w-full rounded-xl border border-slate-700/80 bg-surface-input py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-gold focus:outline-none"
          />
          {form.formState.errors.identifier && (
            <p className="mt-1 text-xs text-signal-notrade">
              {form.formState.errors.identifier.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="tk-gold-cta flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold disabled:opacity-60"
        >
          <span>{form.formState.isSubmitting ? 'Sending...' : 'Send Verification Code'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-400">
        Remember your password?{' '}
        <Link href="/login" className="font-semibold text-gold underline">
          Login
        </Link>
      </p>
    </AuthSplitShell>
  );
}
