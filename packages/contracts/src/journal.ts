import { z } from 'zod';
import type { SetupDirection } from './enums';

export const createJournalEntrySchema = z.object({
  symbol: z.string().trim().min(1).max(20).toUpperCase(),
  direction: z.enum(['BULLISH', 'BEARISH']),
  strategyName: z.string().trim().min(1).max(80),
  entryPrice: z.number().positive(),
  exitPrice: z.number().positive(),
  quantity: z.number().positive(),
  entryReason: z.string().trim().min(5).max(1000),
  exitReason: z.string().trim().min(5).max(1000),
  mistakeTags: z.array(z.string()).default([]),
  followedPlan: z.boolean().default(true),
  aiPredictedDirection: z.enum(['BULLISH', 'BEARISH', 'NEUTRAL']).optional(),
  tradeDate: z.string(),
});

export interface JournalEntryRecord {
  id: string;
  symbol: string;
  direction: SetupDirection;
  strategyName: string;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  pnl: number;
  pnlPct: number;
  outcome: 'WIN' | 'LOSS' | 'BREAKEVEN';
  entryReason: string;
  exitReason: string;
  mistakeTags: string[];
  followedPlan: boolean;
  aiPredictedDirection?: SetupDirection;
  aiReviewSummary: string;
  improvementAction: string;
  tradeDate: string;
  createdAt: string;
}

export interface PerformanceAnalyticsPayload {
  totalTrades: number;
  winRatePct: number;
  expectancyInr: number;
  profitFactor: number;
  maxDrawdownPct: number;
  avgRiskReward: number;
  cumulativePnl: Array<{ date: string; pnl: number }>;
  byStrategy: Array<{ strategy: string; trades: number; winRatePct: number; netPnl: number }>;
  mistakeBreakdown: Array<{ tag: string; count: number; costInr: number }>;
  learningInsights: Array<{ id: string; title: string; observation: string; action: string }>;
}

export type CreateJournalEntryInput = z.infer<typeof createJournalEntrySchema>;
