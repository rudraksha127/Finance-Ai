'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  BookOpen,
  Briefcase,
  CandlestickChart,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  FlaskConical,
  LayoutDashboard,
  Settings,
  Sparkles,
  Target,
} from 'lucide-react';
import { TraderKingLogo } from '@/components/brand/trader-king-logo';
import { cn } from '@/lib/utils';

export interface NavItem {
  label: string;
  href: string;
  matchPrefixes: string[];
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  hasDot?: boolean;
}

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    matchPrefixes: ['/dashboard'],
    icon: LayoutDashboard,
  },
  {
    label: 'Markets & Watchlist',
    href: '/markets/overview',
    matchPrefixes: ['/markets', '/watchlists', '/instruments'],
    icon: Compass,
  },
  {
    label: 'Charts & Analysis',
    href: '/charts',
    matchPrefixes: ['/charts', '/analysis', '/market-depth', '/options-chain', '/futures'],
    icon: CandlestickChart,
  },
  {
    label: 'AI Opportunities',
    href: '/ai/scanner',
    matchPrefixes: ['/ai'],
    icon: Sparkles,
    badge: 'NEW',
  },
  {
    label: 'Trade Planner',
    href: '/planner',
    matchPrefixes: ['/planner'],
    icon: Target,
  },
  {
    label: 'Positions & Portfolio',
    href: '/portfolio',
    matchPrefixes: ['/portfolio'],
    icon: Briefcase,
  },
  {
    label: 'Alerts & Notifications',
    href: '/notifications',
    matchPrefixes: ['/notifications', '/alerts'],
    icon: Bell,
    hasDot: true,
  },
  {
    label: 'Research & Strategies',
    href: '/research/strategies',
    matchPrefixes: ['/research'],
    icon: FlaskConical,
  },
  {
    label: 'Journal & Performance',
    href: '/journal',
    matchPrefixes: ['/journal'],
    icon: BookOpen,
  },
  {
    label: 'Settings & Integrations',
    href: '/settings/profile',
    matchPrefixes: ['/settings', '/support', '/about'],
    icon: Settings,
  },
];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  unreadCount = 0,
  onOpenProModal,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  unreadCount?: number;
  onOpenProModal: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Primary Navigation"
      className={cn(
        'hidden lg:flex flex-col shrink-0 border-r border-slate-800/80 bg-[#080E18] transition-all duration-200 select-none',
        collapsed ? 'w-[78px]' : 'w-[258px]',
      )}
    >
      {/* Logo Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800/60">
        <TraderKingLogo compact={collapsed} />
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-800 bg-surface text-slate-400 hover:border-gold/40 hover:text-gold transition-colors"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {SIDEBAR_NAV_ITEMS.map((item) => {
          const isActive = item.matchPrefixes.some((prefix) => pathname.startsWith(prefix));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                'group flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold',
                isActive
                  ? 'tk-sidebar-active text-white'
                  : 'text-slate-300/90 hover:bg-surface-hover/70 hover:text-white',
              )}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="relative flex shrink-0 items-center justify-center">
                  <Icon
                    className={cn(
                      'h-[18px] w-[18px] transition-colors',
                      isActive ? 'text-gold' : 'text-slate-400 group-hover:text-gold-bright',
                    )}
                  />
                  {item.hasDot && unreadCount > 0 && (
                    <span
                      className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#080E18]"
                      aria-label={`${unreadCount} unread notifications`}
                    />
                  )}
                </span>
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!collapsed && item.badge && (
                <span className="rounded-md bg-gradient-to-r from-[#F9CC63] to-[#DF9B24] px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-[#0B0F17]">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Bull Vignette & Trader King Pro Card */}
      {!collapsed && (
        <div className="p-3 space-y-2.5 border-t border-slate-800/60">
          <div className="relative h-24 w-full overflow-hidden rounded-xl border border-gold/25">
            <img
              src="/images/sidebar-bull.jpg"
              alt="Trader King Golden Bull"
              className="h-full w-full object-cover object-center opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080E18] via-transparent to-transparent" />
          </div>

          <div className="tk-card-gold p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-gold-bright">
              <Crown className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>Trader King Pro</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Unlock advanced AI insights, backtesting &amp; multi-screen alerts.
            </p>
            <button
              type="button"
              onClick={onOpenProModal}
              className="tk-gold-cta mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full py-1.5 text-xs"
            >
              <span>Upgrade Now</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
