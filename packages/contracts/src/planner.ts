import { z } from 'zod';
import type { DecisionState, SetupDirection } from './enums';

export const calculateRiskSchema = z.object({
  symbol: z.string().trim().min(1).max(20),
  accountCapital: z.number().positive(),
  riskPerTradePct: z.number().min(0.1).max(10),
  entryPrice: z.number().positive(),
  stopLoss: z.number().positive(),
  targetPrice: z.number().positive(),
  direction: z.enum(['BULLISH', 'BEARISH']),
});

export interface RiskCalculationResult {
  symbol: string;
  direction: SetupDirection;
  riskAmount: number;
  stopDistance: number;
  stopDistancePct: number;
  rewardDistance: number;
  riskRewardRatio: number;
  recommendedQuantity: number;
  positionExposure: number;
  exposurePctOfCapital: number;
  expectedProfitAtTarget: number;
  expectedLossAtStop: number;
  verdict: 'HEALTHY_RR' | 'LOW_RR_WARNING' | 'INVALID_LEVELS';
  warnings: string[];
}

export const createTradePlanSchema = z.object({
  symbol: z.string().trim().min(1).max(20),
  opportunityId: z.string().optional(),
  direction: z.enum(['BULLISH', 'BEARISH']),
  decisionAtPlan: z.enum(['TRADE', 'WAIT', 'NO_TRADE']).default('TRADE'),
  entryPrice: z.number().positive(),
  entryRangeLow: z.number().positive(),
  entryRangeHigh: z.number().positive(),
  targetPrice: z.number().positive(),
  stopLoss: z.number().positive(),
  accountCapital: z.number().positive(),
  riskPerTradePct: z.number().min(0.1).max(10),
  notes: z.string().max(1000).optional().default(''),
  invalidationRule: z.string().max(300).optional().default(''),
});

export interface TradePlanRecord {
  id: string;
  symbol: string;
  opportunityId?: string;
  direction: SetupDirection;
  decisionAtPlan: DecisionState;
  entryPrice: number;
  entryRangeLow: number;
  entryRangeHigh: number;
  targetPrice: number;
  stopLoss: number;
  recommendedQuantity: number;
  riskRewardRatio: number;
  riskAmount: number;
  positionExposure: number;
  status: 'DRAFT' | 'ACTIVE_TRACKING' | 'EXECUTED_MANUALLY' | 'EXPIRED' | 'DISMISSED';
  notes: string;
  invalidationRule: string;
  createdAt: string;
  expiresAt: string;
}

export type CalculateRiskInput = z.infer<typeof calculateRiskSchema>;
export type CreateTradePlanInput = z.infer<typeof createTradePlanSchema>;
