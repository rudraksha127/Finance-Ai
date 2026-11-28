'use client';

import React from 'react';

export default function GlobalErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen items-center justify-center bg-[#060A11] text-white p-6">
        <div className="max-w-md rounded-2xl border border-amber-400/40 bg-[#0D1522] p-8 text-center space-y-4">
          <h1 className="text-xl font-bold">Trader King Critical Error</h1>
          <p className="text-xs text-slate-300">Please reload the workspace to recover safely.</p>
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-amber-400 px-6 py-2 text-xs font-bold text-slate-950"
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
