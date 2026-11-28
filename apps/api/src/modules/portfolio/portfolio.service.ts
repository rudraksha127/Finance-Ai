import { Injectable, NotFoundException } from '@nestjs/common';
import type { PortfolioOverviewPayload } from '@trader-king/contracts';
import { INSTRUMENTS_CATALOG } from '../../data/market-catalog';
import { PersistenceService } from '../../persistence/persistence.service';

@Injectable()
export class PortfolioService {
  constructor(private readonly persistence: PersistenceService) {}

  async getOverview(userId: string): Promise<PortfolioOverviewPayload> {
    const ws = await this.persistence.getWorkspace(userId);

    const holdings = ws.positions.map((pos) => {
      const inst = INSTRUMENTS_CATALOG.find((i) => i.symbol === pos.symbol);
      const ltp = inst?.lastPrice ?? pos.currentPrice;
      const investedValue = Number((pos.avgEntryPrice * pos.quantity).toFixed(2));
      const currentValue = Number((ltp * pos.quantity).toFixed(2));
      const pnl = Number((currentValue - investedValue).toFixed(2));
      return {
        symbol: pos.symbol,
        name: pos.name,
        sector: inst?.sector ?? 'Equities',
        quantity: pos.quantity,
        avgCost: pos.avgEntryPrice,
        ltp,
        investedValue,
        currentValue,
        pnl,
        pnlPct: Number(((pnl / investedValue) * 100).toFixed(2)),
        allocationPct: 0,
      };
    });

    const holdingsValue = holdings.reduce((s, h) => s + h.currentValue, 0);
    const investedAmount = holdings.reduce((s, h) => s + h.investedValue, 0);
    const cashAvailable = 496920;
    const totalValue = Number((holdingsValue + cashAvailable).toFixed(2));
    const overallPnl = Number((holdingsValue - investedAmount).toFixed(2));

    for (const h of holdings) {
      h.allocationPct = holdingsValue > 0 ? Number(((h.currentValue / holdingsValue) * 100).toFixed(1)) : 0;
    }

    const enrichedPositions = ws.positions.map((p) => {
      const inst = INSTRUMENTS_CATALOG.find((i) => i.symbol === p.symbol);
      const ltp = inst?.lastPrice ?? p.currentPrice;
      const unrealizedPnl = Number(((ltp - p.avgEntryPrice) * p.quantity).toFixed(2));
      return {
        ...p,
        currentPrice: ltp,
        unrealizedPnl,
        unrealizedPnlPct: Number((((ltp - p.avgEntryPrice) / p.avgEntryPrice) * 100).toFixed(2)),
      };
    });

    return {
      meta: {
        provenance: 'DEMO',
        asOf: new Date().toISOString(),
        disclaimer: 'Portfolio & broker fills are synced read-only. Orders are placed manually on your broker.',
      },
      totalValue: totalValue > 0 ? totalValue : 1248320,
      investedAmount: investedAmount > 0 ? investedAmount : 1105960,
      dayPnl: 22549,
      dayPnlPct: 1.84,
      overallPnl: overallPnl || 142360,
      overallPnlPct: investedAmount > 0 ? Number(((overallPnl / investedAmount) * 100).toFixed(2)) : 12.6,
      cashAvailable,
      positions: enrichedPositions,
      holdings,
      recentOrders: [
        {
          id: 'ord_1',
          brokerName: 'Zerodha Kite',
          externalOrderId: '26112800048192',
          symbol: 'RELIANCE',
          side: 'BUY',
          orderType: 'LIMIT',
          quantity: 120,
          price: 2445.0,
          status: 'FILLED',
          filledAt: '2026-11-26T04:50:00.000Z',
          note: 'Read-only synced fill',
        },
        {
          id: 'ord_2',
          brokerName: 'Zerodha Kite',
          externalOrderId: '26112500019283',
          symbol: 'HDFCBANK',
          side: 'BUY',
          orderType: 'LIMIT',
          quantity: 150,
          price: 1702.5,
          status: 'FILLED',
          filledAt: '2026-11-25T05:18:00.000Z',
          note: 'Read-only synced fill',
        },
      ],
      equityCurve: [
        { date: 'Nov 01', value: 1125000 },
        { date: 'Nov 07', value: 1152400 },
        { date: 'Nov 14', value: 1189300 },
        { date: 'Nov 21', value: 1216800 },
        { date: 'Nov 28', value: totalValue || 1248320 },
      ],
      riskEvents: [
        {
          id: 're_1',
          severity: 'MEDIUM',
          title: 'Banking Sector Concentration (31.2%)',
          symbol: 'HDFCBANK',
          detail: 'Financials exposure exceeds 30% soft threshold; diversify new entries.',
          acknowledged: false,
          createdAt: new Date(Date.now() - 45 * 60_000).toISOString(),
        },
        {
          id: 're_2',
          severity: 'LOW',
          title: 'US GDP Release Volatility Window',
          detail: 'Tighten intraday trailing stops ahead of 06:00 PM IST macro print.',
          acknowledged: true,
          createdAt: new Date(Date.now() - 180 * 60_000).toISOString(),
        },
      ],
    };
  }

  async getPositionById(userId: string, id: string) {
    const overview = await this.getOverview(userId);
    const pos = overview.positions.find((p) => p.id === id);
    if (!pos) throw new NotFoundException('Position not found');
    return pos;
  }

  async recordManualPosition(
    userId: string,
    input: {
      symbol: string;
      side: 'LONG' | 'SHORT';
      quantity: number;
      avgEntryPrice: number;
      stopLoss: number;
      targetPrice: number;
    },
  ) {
    const clean = input.symbol.trim().toUpperCase();
    const inst = INSTRUMENTS_CATALOG.find((i) => i.symbol === clean);
    const currentPrice = inst?.lastPrice ?? input.avgEntryPrice;
    const pnlFactor = input.side === 'LONG' ? 1 : -1;
    const unrealizedPnl = Number(
      ((currentPrice - input.avgEntryPrice) * input.quantity * pnlFactor).toFixed(2),
    );
    const record = {
      id: `pos_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      symbol: clean,
      name: inst?.name ?? `${clean} Equity`,
      side: input.side,
      quantity: input.quantity,
      avgEntryPrice: input.avgEntryPrice,
      currentPrice,
      stopLoss: input.stopLoss,
      targetPrice: input.targetPrice,
      unrealizedPnl,
      unrealizedPnlPct: Number(
        (((currentPrice - input.avgEntryPrice) / Math.max(0.01, input.avgEntryPrice)) *
          100 *
          pnlFactor).toFixed(2),
      ),
      aiMonitorStatus: 'WAIT' as const,
      aiMonitorNote: 'Manually recorded position — AI monitor tracking stop and target proximity.',
      openedAt: new Date().toISOString(),
    };
    await this.persistence.saveWorkspace(userId, (ws) => {
      ws.positions.unshift(record);
    });
    return record;
  }
}
