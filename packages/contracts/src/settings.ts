import { z } from 'zod';
import { MARKET_EXCHANGES, RISK_APPETITES, TRADING_STYLES } from './enums';

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  displayCurrency: z.enum(['INR', 'USD']).default('INR'),
  timezone: z.string().default('Asia/Kolkata'),
  defaultExchange: z.enum(MARKET_EXCHANGES).default('NSE'),
  tradingStyle: z.enum(TRADING_STYLES),
  riskAppetite: z.enum(RISK_APPETITES),
});

export const updateRiskPreferencesSchema = z.object({
  defaultCapitalInr: z.number().positive(),
  maxRiskPerTradePct: z.number().min(0.1).max(5),
  maxDailyLossPct: z.number().min(0.5).max(15),
  maxOpenPositions: z.number().int().min(1).max(25),
  requireInvalidationNote: z.boolean(),
  blockLowRrBelow: z.number().min(1).max(5),
});

export interface BrokerConnectionRecord {
  id: string;
  broker: 'ZERODHA_KITE' | 'UPSTOX' | 'ANGEL_ONE' | 'INTERACTIVE_BROKERS';
  displayName: string;
  mode: 'READ_ONLY_SYNC' | 'DISCONNECTED';
  maskedAccountId: string;
  lastSyncedAt?: string;
  autoOrderExecutionAllowed: false;
}

export interface DataSourceRecord {
  id: string;
  name: string;
  provider: string;
  coverage: string;
  status: 'CONNECTED' | 'DELAYED' | 'NOT_LICENSED';
  latencyLabel: string;
  entitlementNote: string;
}

export interface DataPermissionSettings {
  allowAiAnalysisHistory: boolean;
  allowJournalLearningInsights: boolean;
  allowAnonTelemetry: boolean;
  exportFormat: 'JSON' | 'CSV';
}

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdateRiskPreferencesInput = z.infer<typeof updateRiskPreferencesSchema>;
