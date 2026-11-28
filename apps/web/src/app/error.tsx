'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function RouteErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center text-slate-100">
      <div className="tk-card-gold max-w-md w-full p-8 space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/40 bg-red-950/50 text-signal-notrade">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <div className="font-mono text-xs font-bold uppercase text-signal-notrade">500 · Runtime Error</div>
        <h1 className="font-display text-xl font-extrabold text-white">Something went wrong</h1>
        <p className="text-xs text-slate-300">{error.message || 'An unexpected UI error occurred.'}</p>
        <button type="button" onClick={reset} className="tk-gold-cta rounded-full px-6 py-2.5 text-xs font-bold">
          Try Again
        </button>
      </div>
    </main>
  );
}
