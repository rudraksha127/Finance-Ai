import { z } from 'zod';
import type { ApiMeta } from './enums';

export interface StrategyRecord {
  id: string;
  name: string;
  category: 'MOMENTUM' | 'MEAN_REVERSION' | 'BREAKOUT' | 'MULTI_PHILOSOPHY';
  timeframe: string;
  description: string;
  entryRules: string[];
  exitRules: string[];
  riskRules: string[];
  winRatePct: number;
  profitFactor: number;
  maxDrawdownPct: number;
  sharpeRatio: number;
  status: 'LIBRARY' | 'CUSTOM';
  updatedAt: string;
}

export const createStrategySchema = z.object({
  name: z.string().trim().min(3).max(80),
  category: z.enum(['MOMENTUM', 'MEAN_REVERSION', 'BREAKOUT', 'MULTI_PHILOSOPHY']),
  timeframe: z.string().min(1),
  description: z.string().trim().min(10).max(500),
  entryRules: z.array(z.string().trim().min(3)).min(1),
  exitRules: z.array(z.string().trim().min(3)).min(1),
  riskRules: z.array(z.string().trim().min(3)).min(1),
});

export const runBacktestSchema = z.object({
  strategyId: z.string().min(1),
  symbol: z.string().trim().min(1).toUpperCase(),
  startDate: z.string(),
  endDate: z.string(),
  initialCapital: z.number().positive().default(500000),
  slippageBps: z.number().min(0).max(100).default(5),
  commissionPct: z.number().min(0).max(1).default(0.03),
});

export interface BacktestRunRecord {
  id: string;
  strategyId: string;
  strategyName: string;
  symbol: string;
  startDate: string;
  endDate: string;
  initialCapital: number;
  finalCapital: number;
  netReturnPct: number;
  benchmarkReturnPct: number;
  sharpeRatio: number;
  maxDrawdownPct: number;
  winRatePct: number;
  totalTrades: number;
  equityCurve: Array<{ date: string; strategy: number; benchmark: number }>;
  meta: ApiMeta;
  createdAt: string;
}

export interface PhilosophyProfile {
  id: string;
  name: string;
  school: string;
  corePrinciples: string[];
  favoredConditions: string[];
  avoidConditions: string[];
  riskFocus: string;
  disclaimer: string;
}

export type CreateStrategyInput = z.infer<typeof createStrategySchema>;
export type RunBacktestInput = z.infer<typeof runBacktestSchema>;
