'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Lock, ReceiptText } from 'lucide-react';
import type { BrokerOrderReadOnly } from '@trader-king/contracts';
import { AppShell } from '@/components/layout/app-shell';
import { PortfolioSubNav } from '@/components/portfolio/portfolio-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

export default function BrokerOrdersReadOnlyPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['portfolio', 'orders'],
    queryFn: () => apiFetch<BrokerOrderReadOnly[]>('/portfolio/orders'),
  });

  return (
    <AppShell
      title="Broker Order Sync (Read-Only)"
      subtitle="Mirrored history of orders manually executed on your connected broker account."
      icon={<ReceiptText className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <PortfolioSubNav />

        <div className="flex items-center gap-2 rounded-xl border border-gold/30 bg-gold/10 px-4 py-2.5 text-xs text-gold-bright">
          <Lock className="h-4 w-4 shrink-0" />
          <span>Read-Only Audit Trail: Trader King cannot submit, modify, or cancel broker orders.</span>
        </div>

        {error ? (
          <ErrorState message="Unable to load synced orders" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-56" />
        ) : (
          <div className="tk-card p-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Order ID</th>
                  <th className="py-2">Broker</th>
                  <th className="py-2">Symbol</th>
                  <th className="py-2">Side / Type</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Price</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 font-mono text-slate-300">{o.externalOrderId}</td>
                    <td className="py-3 text-white">{o.brokerName}</td>
                    <td className="py-3 font-bold text-white">{o.symbol}</td>
                    <td className="py-3 font-mono text-gold">{o.side} · {o.orderType}</td>
                    <td className="py-3 text-right font-mono">{o.quantity}</td>
                    <td className="py-3 text-right font-mono">₹{o.price}</td>
                    <td className="py-3 font-mono font-bold text-signal-trade">{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}
