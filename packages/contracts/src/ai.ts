import { z } from 'zod';
import type { ApiMeta, DecisionState, ForecastHorizon, MarketExchange, SetupDirection } from './enums';

export interface HorizonScenario {
  horizon: ForecastHorizon;
  bias: SetupDirection;
  expectedMovePct: number;
  probabilityPct: number;
  targetZone: string;
  invalidationZone: string;
  summary: string;
}

export interface AiOpportunity {
  id: string;
  symbol: string;
  name: string;
  exchange: MarketExchange;
  sector: string;
  lastPrice: number;
  changePct: number;
  decision: DecisionState;
  direction: SetupDirection;
  score: number;
  confidencePct: number;
  timeframe: string;
  setupTitle: string;
  plainEnglishSummary: string;
  entryZone: [number, number];
  targetPrice: number;
  stopLoss: number;
  riskRewardRatio: number;
  supportingEvidence: string[];
  conflictingEvidence: string[];
  riskWarnings: string[];
  marketContext: string;
  horizons: HorizonScenario[];
  generatedAt: string;
  expiresAt: string;
  provenance: ApiMeta['provenance'];
}

export interface ScannerConfig {
  universes: MarketExchange[];
  minScore: number;
  minConfidencePct: number;
  decisions: DecisionState[];
  timeframes: string[];
  sectors: string[];
}

export const scannerFilterSchema = z.object({
  universes: z.array(z.enum(['NSE', 'BSE', 'MCX', 'GLOBAL'])).min(1),
  minScore: z.number().min(0).max(100),
  minConfidencePct: z.number().min(0).max(100),
  decisions: z.array(z.enum(['TRADE', 'WAIT', 'NO_TRADE'])).min(1),
  timeframes: z.array(z.string()).min(1),
  sectors: z.array(z.string()),
});

export type ScannerFilterInput = z.infer<typeof scannerFilterSchema>;
