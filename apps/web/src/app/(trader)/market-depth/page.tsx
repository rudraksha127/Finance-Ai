'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Layers } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { ChartsSubNav } from '@/components/markets/charts-sub-nav';
import { ErrorState, SkeletonCard } from '@/components/feedback/state-blocks';
import { apiFetch } from '@/lib/api-client';

interface DepthLevel {
  level: number;
  price: number;
  quantity: number;
  orders: number;
}

interface MarketDepthPayload {
  symbol: string;
  ltp: number;
  totalBidQty: number;
  totalAskQty: number;
  bids: DepthLevel[];
  asks: DepthLevel[];
}

export default function MarketDepthPage() {
  const [symbol, setSymbol] = useState('RELIANCE');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['depth', symbol],
    queryFn: () => apiFetch<MarketDepthPayload>(`/markets/depth/${symbol}`),
  });

  return (
    <AppShell
      title="Market Depth (Order Book)"
      subtitle="Simulated Level-2 bid/ask liquidity ladder and order imbalance view."
      icon={<Layers className="h-5 w-5 text-gold" />}
    >
      <div className="space-y-5">
        <ChartsSubNav />

        <div className="tk-card flex items-center justify-between px-4 py-3 text-xs">
          <select
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            className="rounded-lg border border-gold/40 bg-surface-input px-3 py-1.5 font-bold text-white"
          >
            {['RELIANCE', 'HDFCBANK', 'TCS', 'INFY', 'SBIN'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <span className="text-amber-300">Simulated Level-2 Snapshot (Licensed L2 feed not attached)</span>
        </div>

        {error ? (
          <ErrorState message="Unable to load market depth" onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <SkeletonCard className="h-72" />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="tk-card p-5 space-y-3">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-signal-trade">BIDS (Buy Depth)</span>
                <span className="font-mono text-slate-300">Total: {data.totalBidQty.toLocaleString('en-IN')}</span>
              </div>
              <table className="w-full text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-1.5 text-left">Orders</th>
                    <th className="py-1.5 text-right">Qty</th>
                    <th className="py-1.5 text-right">Bid Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {data.bids.map((b) => (
                    <tr key={b.level}>
                      <td className="py-2 font-mono text-slate-400">{b.orders}</td>
                      <td className="py-2 text-right font-mono text-slate-200">{b.quantity}</td>
                      <td className="py-2 text-right font-mono font-bold text-signal-trade">₹{b.price.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="tk-card p-5 space-y-3">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-signal-notrade">ASKS (Sell Depth)</span>
                <span className="font-mono text-slate-300">Total: {data.totalAskQty.toLocaleString('en-IN')}</span>
              </div>
              <table className="w-full text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-1.5 text-left">Ask Price</th>
                    <th className="py-1.5 text-right">Qty</th>
                    <th className="py-1.5 text-right">Orders</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {data.asks.map((a) => (
                    <tr key={a.level}>
                      <td className="py-2 font-mono font-bold text-signal-notrade">₹{a.price.toFixed(2)}</td>
                      <td className="py-2 text-right font-mono text-slate-200">{a.quantity}</td>
                      <td className="py-2 text-right font-mono text-slate-400">{a.orders}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
