'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Briefcase, Compass, Crown, LayoutDashboard, Sparkles, Target, X } from 'lucide-react';
import { apiFetch } from '@/lib/api-client';
import { useAuth } from '@/components/providers/auth-provider';
import { useRealtimeNotifications } from '@/hooks/use-websocket';
import { TraderKingLogo } from '@/components/brand/trader-king-logo';
import { SIDEBAR_NAV_ITEMS, Sidebar } from './sidebar';
import { TopHeader } from './top-header';
import { CommandPalette } from './command-palette';
import { cn } from '@/lib/utils';

const MOBILE_TABS = [
  { label: 'Home', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Markets', href: '/markets/overview', icon: Compass },
  { label: 'AI Scan', href: '/ai/scanner', icon: Sparkles },
  { label: 'Planner', href: '/planner', icon: Target },
  { label: 'Portfolio', href: '/portfolio', icon: Briefcase },
];

export function AppShell({
  children,
  title,
  subtitle,
  icon,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [proModalOpen, setProModalOpen] = useState(false);

  useRealtimeNotifications();

  const notifQuery = useQuery({
    queryKey: ['notifications', 'unread-badge'],
    queryFn: () => apiFetch<{ unreadCount: number }>('/notifications'),
    enabled: Boolean(user),
    staleTime: 30_000,
  });

  if (!isLoading && !user) {
    // Redirect unauthenticated user safely on client mount
    if (typeof window !== 'undefined') {
      router.replace('/login');
    }
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-slate-300 text-sm">
        Redirecting to Trader King login...
      </div>
    );
  }

  const unreadCount = notifQuery.data?.unreadCount ?? 0;

  return (
    <div className="flex min-h-screen bg-canvas text-slate-100">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        unreadCount={unreadCount}
        onOpenProModal={() => setProModalOpen(true)}
      />

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-black/70 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 bg-[#080E18] border-r border-slate-800 p-4 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <TraderKingLogo />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {SIDEBAR_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = item.matchPrefixes.some((p) => pathname.startsWith(p));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
                        active ? 'tk-sidebar-active text-white' : 'text-slate-300',
                      )}
                    >
                      <Icon className={cn('h-4 w-4', active ? 'text-gold' : 'text-slate-400')} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0 pb-16 lg:pb-0">
        <TopHeader
          title={title}
          subtitle={subtitle}
          icon={icon}
          unreadCount={unreadCount}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 py-5 lg:px-6">{children}</main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-slate-800 bg-[#080E18]/95 py-2 backdrop-blur-md lg:hidden"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'flex flex-col items-center gap-0.5 text-[11px] font-medium px-2 py-1 rounded-lg',
                active ? 'text-gold' : 'text-slate-400',
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />

      {/* Trader King Pro Demo Modal */}
      {proModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Trader King Pro Preview"
          onClick={() => setProModalOpen(false)}
        >
          <div className="tk-card-gold max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gold-bright font-display font-bold text-lg">
                <Crown className="h-5 w-5 text-gold" /> Trader King Pro (Preview)
              </div>
              <button
                type="button"
                onClick={() => setProModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-300">
              All MPFM AI scanner, backtesting, and risk calculator features are unlocked in this local Trader King workspace for evaluation.
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-300">
              <li>• Multi-Philosophy Financial Model multi-horizon scenarios</li>
              <li>• Unlimited custom watchlists &amp; real-time alert rules</li>
              <li>• Historical strategy backtester with slippage &amp; cost modeling</li>
              <li>• Zero autonomous execution — 100% human-in-the-loop safety</li>
            </ul>
            <button
              type="button"
              onClick={() => setProModalOpen(false)}
              className="tk-gold-cta mt-5 w-full rounded-full py-2.5 text-sm"
            >
              Continue Using Workspace
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
