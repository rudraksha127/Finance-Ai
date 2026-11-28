'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, MailCheck, ShieldCheck, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { AuthSplitShell } from '@/components/auth/auth-split-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { ApiError, apiFetch } from '@/lib/api-client';
import type { AuthUser } from '@trader-king/contracts';

function VerifyOtpInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { setUser } = useAuth();

  const initialIdentifier = params.get('identifier') || '';
  const purpose = (params.get('purpose') as 'REGISTER' | 'PASSWORD_RESET' | 'TWO_FACTOR') || 'REGISTER';
  const initialDemoOtp = params.get('demoOtp') || '';

  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(30);
  const [demoOtpBanner, setDemoOtpBanner] = useState(initialDemoOtp);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleDigitChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setDigits(pasted.split(''));
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length !== 6) {
      setError('Please enter all 6 digits of your verification code.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch<{
        verified: boolean;
        purpose: string;
        user?: AuthUser;
        resetToken?: string;
      }>('/auth/otp/verify', {
        method: 'POST',
        json: { identifier, purpose, code },
      });

      if (res.purpose === 'PASSWORD_RESET' && res.resetToken) {
        toast.success('OTP verified! Create your new password.');
        router.push(`/reset-password?token=${encodeURIComponent(res.resetToken)}`);
        return;
      }

      if (res.user) {
        setUser(res.user);
      }
      toast.success('Account verified!');
      router.push('/setup');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async (channel: 'EMAIL' | 'WHATSAPP_DEMO') => {
    try {
      const res = await apiFetch<{ demoOtpCode?: string; message: string }>('/auth/otp/resend', {
        method: 'POST',
        json: { identifier, purpose, channel },
      });
      setCountdown(30);
      if (res.demoOtpCode) {
        setDemoOtpBanner(res.demoOtpCode);
      }
      toast.success(
        channel === 'WHATSAPP_DEMO'
          ? 'WhatsApp OTP dispatched (Demo mode).'
          : 'Verification code resent.',
      );
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not resend OTP');
    }
  };

  return (
    <AuthSplitShell
      badges={[
        { icon: <ShieldCheck className="h-4 w-4" />, title: 'Secure & Private', subtitle: 'Encrypted session' },
        { icon: <Zap className="h-4 w-4" />, title: 'OTP Verification', subtitle: 'Instant 6-digit check' },
        { icon: <Lock className="h-4 w-4" />, title: 'Account Protection', subtitle: 'Your data stays safe' },
      ]}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Link href="/register" className="text-slate-300 hover:text-white" aria-label="Back">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h2 className="font-display text-xl font-bold text-white">Verify Your Account</h2>
        </div>
        <div className="text-right">
          <span className="text-xs font-medium text-slate-300">Step 2 of 3</span>
          <div className="mt-1 flex items-center gap-1">
            <span className="h-1 w-10 rounded-full bg-gold" />
            <span className="h-1 w-10 rounded-full bg-gold" />
            <span className="h-1 w-10 rounded-full bg-slate-700" />
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-gold shadow-gold">
          <MailCheck className="h-7 w-7" />
        </div>
        <h3 className="font-display text-2xl font-bold text-white">Enter OTP</h3>
        <p className="mt-1 text-xs text-slate-400">We&apos;ve sent a 6-digit verification code to</p>

        <div className="mt-3 flex items-center gap-2 rounded-full border border-slate-700 bg-surface-input px-4 py-1.5 text-xs">
          <input
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            aria-label="Verification identifier"
            className="bg-transparent text-slate-200 focus:outline-none w-48 text-center"
          />
          <button
            type="button"
            onClick={() => inputRefs.current[0]?.focus()}
            className="text-gold font-medium"
          >
            Edit
          </button>
        </div>
      </div>

      {demoOtpBanner && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-gold/35 bg-gold/10 px-4 py-2 text-xs text-gold-bright">
          <span>
            Local Dev OTP Code: <strong className="font-mono text-sm">{demoOtpBanner}</strong>
          </span>
          <button
            type="button"
            onClick={() => setDigits(demoOtpBanner.slice(0, 6).split(''))}
            className="inline-flex items-center gap-1 rounded-md bg-gold/20 px-2 py-1 font-semibold hover:bg-gold/30"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> Auto-fill
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-2 text-xs text-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleVerify} className="mt-6 space-y-5">
        <div className="flex justify-center gap-2.5" onPaste={handlePaste}>
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              aria-label={`OTP digit ${idx + 1}`}
              onChange={(e) => handleDigitChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              className="h-12 w-11 sm:h-14 sm:w-12 rounded-xl border border-slate-700 bg-surface-input text-center font-mono text-xl font-bold text-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
            />
          ))}
        </div>

        <div className="text-center text-xs text-slate-400">
          Didn&apos;t receive the code?{' '}
          {countdown > 0 ? (
            <span className="text-gold font-mono">Resend OTP in 00:{String(countdown).padStart(2, '0')}</span>
          ) : (
            <button
              type="button"
              onClick={() => handleResend('EMAIL')}
              className="font-semibold text-gold underline"
            >
              Resend OTP
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="tk-gold-cta flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold disabled:opacity-60"
        >
          <span>{submitting ? 'Verifying...' : 'Verify & Continue'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <div className="h-px flex-1 bg-slate-800" />
          <span>or</span>
          <div className="h-px flex-1 bg-slate-800" />
        </div>

        <button
          type="button"
          onClick={() => handleResend('WHATSAPP_DEMO')}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-500/35 bg-surface-input py-2.5 text-xs font-medium text-emerald-300 hover:bg-emerald-950/30 transition-colors"
        >
          Get OTP on WhatsApp (Demo Channel)
        </button>
      </form>
    </AuthSplitShell>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <VerifyOtpInner />
    </Suspense>
  );
}
