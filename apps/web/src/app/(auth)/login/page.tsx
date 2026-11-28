'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { loginSchema, type LoginInput, type AuthUser } from '@trader-king/contracts';
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { AuthSplitShell } from '@/components/auth/auth-split-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { ApiError, apiFetch } from '@/lib/api-client';

export default function LoginPage() {
  const router = useRouter();
  const { setUser, demoLogin } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = async (values: LoginInput) => {
    setServerError(null);
    try {
      const res = await apiFetch<{ user: AuthUser }>('/auth/login', {
        method: 'POST',
        json: values,
      });
      setUser(res.user);
      toast.success(`Welcome back, ${res.user.fullName}`);
      router.push(res.user.onboardingCompleted ? '/dashboard' : '/setup');
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError('Unable to reach Trader King API. Try Demo Workspace or start the API server.');
      }
    }
  };

  const handleDemoLogin = async () => {
    setDemoLoading(true);
    setServerError(null);
    try {
      const u = await demoLogin();
      toast.success(`Signed in as ${u.fullName} (Demo Session)`);
      router.push('/dashboard');
    } catch {
      setServerError('Demo login failed. Ensure the backend API is running on port 4000.');
    } finally {
      setDemoLoading(false);
    }
  };

  const handleOAuthDemo = async (provider: string) => {
    toast.info(`${provider} OAuth is configured in Demo Mode — launching demo trader workspace.`);
    await handleDemoLogin();
  };

  return (
    <AuthSplitShell
      badges={[
        { icon: <Zap className="h-4 w-4" />, title: 'AI Trade Signals', subtitle: 'Trade · Wait · No Trade' },
        { icon: <Activity className="h-4 w-4" />, title: 'Live Market Analysis', subtitle: 'Stocks · Indices · F&O · MCX' },
        { icon: <ShieldCheck className="h-4 w-4" />, title: 'Risk Intelligence', subtitle: 'SL · Target · Position Size' },
      ]}
    >
      {/* Top Segmented Pill Switcher matching PNG */}
      <div className="grid grid-cols-2 rounded-full border border-slate-700/80 bg-[#0A101B] p-1">
        <span className="tk-gold-cta rounded-full py-2 text-center text-sm font-bold">Login</span>
        <Link
          href="/register"
          className="rounded-full py-2 text-center text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          Create Account
        </Link>
      </div>

      <div className="mt-6 text-center">
        <h2 className="font-display text-2xl font-bold text-white">Welcome Back 👑</h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-400">
          Continue your trading journey with Trader King
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label htmlFor="identifier" className="sr-only">
            Email or Username
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              id="identifier"
              type="text"
              placeholder="Email or Username (e.g. demo@traderking.ai)"
              {...form.register('identifier')}
              className="w-full rounded-xl border border-slate-700/80 bg-surface-input py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
            />
          </div>
          {form.formState.errors.identifier && (
            <p className="mt-1 text-xs text-signal-notrade">
              {form.formState.errors.identifier.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="sr-only">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password (demo: Trader@1234)"
              {...form.register('password')}
              className="w-full rounded-xl border border-slate-700/80 bg-surface-input py-3 pl-10 pr-11 text-sm text-white placeholder:text-slate-400 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-3 text-slate-400 hover:text-white"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {form.formState.errors.password && (
            <p className="mt-1 text-xs text-signal-notrade">
              {form.formState.errors.password.message}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              {...form.register('rememberMe')}
              className="h-4 w-4 rounded border-slate-600 bg-surface-input text-gold focus:ring-gold"
            />
            <span>Remember me</span>
          </label>
          <Link href="/forgot-password" className="font-medium text-gold hover:underline">
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="tk-gold-cta flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold disabled:opacity-60"
        >
          <span>{form.formState.isSubmitting ? 'Signing in...' : 'Login'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {/* Instant Demo Session */}
      <button
        type="button"
        disabled={demoLoading}
        onClick={handleDemoLogin}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-gold/40 bg-gold/10 py-2.5 text-xs font-semibold text-gold-bright hover:bg-gold/20 transition-colors disabled:opacity-60"
      >
        <Sparkles className="h-3.5 w-3.5" />
        <span>{demoLoading ? 'Starting Demo...' : '1-Click Demo Login (demo@traderking.ai)'}</span>
      </button>

      <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
        <div className="h-px flex-1 bg-slate-800" />
        <span>or continue with</span>
        <div className="h-px flex-1 bg-slate-800" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleOAuthDemo('Google')}
          className="flex items-center justify-center gap-2 rounded-full border border-slate-700 bg-surface-input py-2.5 text-xs font-medium text-slate-200 hover:border-gold/40 transition-colors"
        >
          <span className="font-bold text-emerald-400">G</span> Continue with Google
        </button>
        <button
          type="button"
          onClick={() => handleOAuthDemo('Apple')}
          className="flex items-center justify-center gap-2 rounded-full border border-slate-700 bg-surface-input py-2.5 text-xs font-medium text-slate-200 hover:border-gold/40 transition-colors"
        >
          <span></span> Continue with Apple
        </button>
      </div>

      <p className="mt-5 text-center text-[11px] text-slate-400">
        By logging in, you agree to our{' '}
        <Link href="/about" className="text-gold underline">
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link href="/about" className="text-gold underline">
          Privacy Policy
        </Link>
        .
      </p>
    </AuthSplitShell>
  );
}
