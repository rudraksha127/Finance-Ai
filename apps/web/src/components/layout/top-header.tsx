'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  ChevronDown,
  HelpCircle,
  LogOut,
  Menu,
  Search,
  Settings,
  Shield,
  User,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { ProvenanceBanner } from '@/components/feedback/provenance-banner';
import { cn } from '@/lib/utils';

export function TopHeader({
  title,
  subtitle,
  icon,
  unreadCount = 0,
  onOpenSearch,
  onOpenMobileMenu,
  provenance = 'DEMO',
}: {
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  unreadCount?: number;
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
  provenance?: 'DEMO' | 'ML_ENGINE' | 'HISTORICAL_CACHE';
}) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = (user?.fullName || 'TK')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#080E18]/90 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
        {/* Left: mobile menu + optional page header */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-surface text-slate-300 hover:border-gold/40 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          {title ? (
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {icon}
                <h1 className="font-display text-lg font-bold tracking-tight text-white truncate sm:text-xl">
                  {title}
                </h1>
              </div>
              {subtitle && (
                <p className="text-xs text-slate-400 truncate">{subtitle}</p>
              )}
            </div>
          ) : (
            <ProvenanceBanner provenance={provenance} compact className="hidden md:inline-flex" />
          )}
        </div>

        {/* Right: Global Search + Notifications + Help + User */}
        <div className="flex items-center gap-2.5 ml-auto">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-700/80 bg-surface-input px-3 py-2 text-xs text-slate-400 hover:border-gold/50 hover:text-slate-200 transition-colors w-44 sm:w-72 md:w-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span className="truncate">Search stocks, indices, F&amp;O (e.g. RELIANCE)...</span>
            </span>
            <kbd className="hidden sm:inline-flex items-center rounded border border-slate-700 bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
              Ctrl + K
            </kbd>
          </button>

          <Link
            href="/notifications"
            aria-label={`Notifications (${unreadCount} unread)`}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-surface text-slate-300 hover:border-gold/40 hover:text-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>

          <Link
            href="/support"
            aria-label="Help & FAQ"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-surface text-slate-300 hover:border-gold/40 hover:text-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <HelpCircle className="h-4 w-4" />
          </Link>

          {/* Profile Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label="Account menu"
              className="flex items-center gap-2 rounded-full border border-gold/40 bg-surface py-1 pl-1 pr-2.5 hover:border-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#F9CC63] to-[#CA8A04] font-display text-xs font-extrabold text-[#0B0F17]">
                {initials}
              </span>
              <ChevronDown className={cn('h-3.5 w-3.5 text-slate-300 transition-transform', menuOpen && 'rotate-180')} />
            </button>

            {menuOpen && (
              <div
                className="tk-card-gold absolute right-0 mt-2 w-60 p-2 z-50"
                onMouseLeave={() => setMenuOpen(false)}
              >
                <div className="border-b border-slate-800 px-3 py-2">
                  <p className="text-sm font-semibold text-white truncate">{user?.fullName || 'Trader'}</p>
                  <p className="text-xs text-slate-400 truncate">{user?.email || 'demo@traderking.ai'}</p>
                </div>
                <div className="py-1 space-y-0.5">
                  <Link
                    href="/settings/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-200 hover:bg-surface-hover"
                  >
                    <User className="h-3.5 w-3.5 text-gold" /> Profile &amp; Preferences
                  </Link>
                  <Link
                    href="/settings/risk"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-200 hover:bg-surface-hover"
                  >
                    <Shield className="h-3.5 w-3.5 text-gold" /> Risk Guardrails
                  </Link>
                  <Link
                    href="/settings/security"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-200 hover:bg-surface-hover"
                  >
                    <Settings className="h-3.5 w-3.5 text-gold" /> Security &amp; Sessions
                  </Link>
                </div>
                <div className="border-t border-slate-800 pt-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-signal-notrade hover:bg-red-950/40"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
