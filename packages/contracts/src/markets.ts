import { z } from 'zod';
import type { ApiMeta, MarketExchange } from './enums';

export interface IndexQuote {
  symbol: string;
  name: string;
  region: 'IN' | 'US' | 'EU' | 'UK' | 'JP' | 'HK';
  exchange: MarketExchange;
  last: number;
  change: number;
  changePct: number;
  sparkline: number[];
  currency: 'INR' | 'USD';
}

export interface SectorMetric {
  sector: string;
  changePct: number;
  advances: number;
  declines: number;
  leader: string;
  laggard: string;
  bias: 'Bullish' | 'Neutral' | 'Bearish';
}

export interface InstrumentSummary {
  symbol: string;
  name: string;
  exchange: MarketExchange;
  segment: 'EQ' | 'F&O' | 'INDEX' | 'COMMODITY' | 'FOREX' | 'CRYPTO';
  sector: string;
  marketCapCategory: 'Large Cap' | 'Mid Cap' | 'Small Cap' | 'Index';
  marketCapCr: number;
  lastPrice: number;
  change: number;
  changePct: number;
  volume: number;
  avgVolume: number;
  rsi14: number;
  pe: number;
  roe: number;
  roce: number;
  epsTtm: number;
  dividendYield: number;
  high52w: number;
  low52w: number;
  oiLots?: number;
  oiChangePct?: number;
  currency: 'INR' | 'USD';
  sparkline: number[];
}

export interface CandleBar {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ema20?: number;
}

export interface EconomicEventItem {
  id: string;
  timeIst: string;
  date: string;
  country: 'US' | 'IN' | 'EU' | 'JP' | 'UK';
  event: string;
  impact: 'High' | 'Medium' | 'Low';
  actual: string | null;
  forecast: string | null;
  previous: string | null;
  description: string;
  historicalImpacts: Array<{ asset: string; avgMove: string }>;
  historicalTrend: Array<{ period: string; value: number }>;
}

export interface MarketOverviewPayload {
  meta: ApiMeta;
  marketStatus: 'OPEN' | 'CLOSED' | 'PRE_OPEN';
  indianIndices: IndexQuote[];
  globalIndices: IndexQuote[];
  sectors: SectorMetric[];
  topGainers: InstrumentSummary[];
  topLosers: InstrumentSummary[];
  commodities: Array<{ name: string; price: number; changePct: number; unit: string }>;
  forex: Array<{ pair: string; rate: number; changePct: number }>;
  crypto: Array<{ symbol: string; priceUsd: number; changePct: number }>;
  news: Array<{ id: string; title: string; source: string; timeAgo: string; impact: string }>;
  upcomingEvents: EconomicEventItem[];
}

export interface WatchlistRule {
  id: string;
  label: string;
  conditionType: 'PCT_MOVE' | 'HIGH_52W' | 'AI_SIGNAL';
  threshold?: number;
  enabled: boolean;
}

export interface WatchlistRecord {
  id: string;
  name: string;
  description: string;
  isPrimary: boolean;
  tags: string[];
  symbols: string[];
  sharingMode: 'PRIVATE' | 'READONLY_LINK';
  rules: WatchlistRule[];
  createdAt: string;
  updatedAt: string;
}

export const createWatchlistSchema = z.object({
  name: z.string().trim().min(2).max(50),
  description: z.string().trim().max(200).optional().default(''),
  tags: z.array(z.string().trim().max(24)).max(6).optional().default([]),
  symbols: z.array(z.string().trim().toUpperCase()).optional().default([]),
});

export const updateWatchlistSchema = z.object({
  name: z.string().trim().min(2).max(50).optional(),
  description: z.string().trim().max(200).optional(),
  tags: z.array(z.string().trim().max(24)).max(6).optional(),
  symbols: z.array(z.string().trim().toUpperCase()).optional(),
  sharingMode: z.enum(['PRIVATE', 'READONLY_LINK']).optional(),
  rules: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        conditionType: z.enum(['PCT_MOVE', 'HIGH_52W', 'AI_SIGNAL']),
        threshold: z.number().optional(),
        enabled: z.boolean(),
      }),
    )
    .optional(),
});

export type CreateWatchlistInput = z.infer<typeof createWatchlistSchema>;
export type UpdateWatchlistInput = z.infer<typeof updateWatchlistSchema>;
