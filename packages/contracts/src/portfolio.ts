import type { ApiMeta, DecisionState } from './enums';

export interface PositionRecord {
  id: string;
  symbol: string;
  name: string;
  side: 'LONG' | 'SHORT';
  quantity: number;
  avgEntryPrice: number;
  currentPrice: number;
  stopLoss: number;
  targetPrice: number;
  unrealizedPnl: number;
  unrealizedPnlPct: number;
  aiMonitorStatus: DecisionState;
  aiMonitorNote: string;
  openedAt: string;
}

export interface HoldingRecord {
  symbol: string;
  name: string;
  sector: string;
  quantity: number;
  avgCost: number;
  ltp: number;
  investedValue: number;
  currentValue: number;
  pnl: number;
  pnlPct: number;
  allocationPct: number;
}

export interface BrokerOrderReadOnly {
  id: string;
  brokerName: string;
  externalOrderId: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  orderType: 'LIMIT' | 'MARKET' | 'SL';
  quantity: number;
  price: number;
  status: 'FILLED' | 'OPEN' | 'CANCELLED';
  filledAt: string;
  note: string;
}

export interface PortfolioOverviewPayload {
  meta: ApiMeta;
  totalValue: number;
  investedAmount: number;
  dayPnl: number;
  dayPnlPct: number;
  overallPnl: number;
  overallPnlPct: number;
  cashAvailable: number;
  positions: PositionRecord[];
  holdings: HoldingRecord[];
  recentOrders: BrokerOrderReadOnly[];
  equityCurve: Array<{ date: string; value: number }>;
  riskEvents: Array<{
    id: string;
    severity: 'HIGH' | 'MEDIUM' | 'LOW';
    title: string;
    symbol?: string;
    detail: string;
    acknowledged: boolean;
    createdAt: string;
  }>;
}
