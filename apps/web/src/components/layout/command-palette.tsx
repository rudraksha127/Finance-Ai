'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  ArrowRight,
  BarChart2,
  BookOpen,
  CandlestickChart,
  FlaskConical,
  Search,
  Sparkles,
  Target,
  X,
} from 'lucide-react';

const QUICK_SYMBOLS = [
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', sector: 'Oil & Gas' },
  { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', sector: 'Banking' },
  { symbol: 'INFY', name: 'Infosys Ltd', sector: 'IT' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', sector: 'Banking' },
  { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking' },
  { symbol: 'ADANIENT', name: 'Adani Enterprises Ltd', sector: 'Energy' },
  { symbol: 'HINDALCO', name: 'Hindalco Industries Ltd', sector: 'Metal' },
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Global Tech' },
];

const QUICK_ROUTES = [
  { label: 'Main Dashboard', href: '/dashboard', icon: BarChart2 },
  { label: 'AI Opportunity Scanner', href: '/ai/scanner', icon: Sparkles },
  { label: 'Global Market Overview', href: '/markets/overview', icon: BarChart2 },
  { label: 'My Watchlists', href: '/watchlists', icon: CandlestickChart },
  { label: 'Trade Planner & Risk Calculator', href: '/planner', icon: Target },
  { label: 'Research & Backtesting', href: '/research/strategies', icon: FlaskConical },
  { label: 'Trade Journal & Analytics', href: '/journal', icon: BookOpen },
];

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [open, onOpenChange]);

  const filteredSymbols = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_SYMBOLS;
    return QUICK_SYMBOLS.filter(
      (s) =>
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q),
    );
  }, [query]);

  if (!open) return null;

  const navigate = (href: string) => {
    onOpenChange(false);
    setQuery('');
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 pt-[12vh] px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Quick command search"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="tk-card-gold w-full max-w-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command className="w-full bg-transparent text-slate-100" shouldFilter={false}>
          <div className="flex items-center border-b border-slate-800 px-4 py-3">
            <Search className="mr-3 h-4 w-4 text-gold" aria-hidden="true" />
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Jump to symbol (e.g. RELIANCE, HDFCBANK) or feature..."
              className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close command palette"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <Command.List className="max-h-96 overflow-y-auto p-2 space-y-3">
            <div>
              <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Instruments
              </p>
              {filteredSymbols.map((item) => (
                <div key={item.symbol} className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 hover:bg-surface-hover">
                  <button
                    type="button"
                    onClick={() => navigate(`/instruments/${item.symbol}`)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span className="rounded bg-gold/15 px-2 py-0.5 font-mono text-xs font-bold text-gold-bright">
                      {item.symbol}
                    </span>
                    <span className="text-sm text-slate-200 truncate">{item.name}</span>
                    <span className="text-xs text-slate-500">{item.sector}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/ai/analysis/${item.symbol}`)}
                    className="inline-flex items-center gap-1 rounded-md border border-gold/30 bg-gold/10 px-2 py-1 text-[11px] font-medium text-gold-bright hover:bg-gold/20"
                  >
                    AI View <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {filteredSymbols.length === 0 && (
                <p className="px-3 py-2 text-xs text-slate-500">No matching symbols in quick index.</p>
              )}
            </div>

            <div>
              <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Workspaces
              </p>
              {QUICK_ROUTES.map((route) => {
                const Icon = route.icon;
                return (
                  <button
                    key={route.href}
                    type="button"
                    onClick={() => navigate(route.href)}
                    className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm text-slate-200 hover:bg-surface-hover hover:text-gold-bright"
                  >
                    <Icon className="h-4 w-4 text-gold" aria-hidden="true" />
                    <span>{route.label}</span>
                  </button>
                );
              })}
            </div>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
