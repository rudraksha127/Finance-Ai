export const DECISION_STATES = ['TRADE', 'WAIT', 'NO_TRADE'] as const;
export type DecisionState = (typeof DECISION_STATES)[number];

export const SETUP_DIRECTIONS = ['BULLISH', 'BEARISH', 'NEUTRAL'] as const;
export type SetupDirection = (typeof SETUP_DIRECTIONS)[number];

export const MARKET_EXCHANGES = ['NSE', 'BSE', 'MCX', 'GLOBAL'] as const;
export type MarketExchange = (typeof MARKET_EXCHANGES)[number];

export const TRADING_EXPERIENCE_LEVELS = [
  'NEW',
  'BEGINNER',
  'INTERMEDIATE',
  'PROFESSIONAL',
] as const;
export type TradingExperience = (typeof TRADING_EXPERIENCE_LEVELS)[number];

export const TRADING_STYLES = [
  'INTRADAY',
  'SWING',
  'POSITIONAL',
  'INVESTMENT',
] as const;
export type TradingStyle = (typeof TRADING_STYLES)[number];

export const RISK_APPETITES = ['CONSERVATIVE', 'MODERATE', 'AGGRESSIVE'] as const;
export type RiskAppetite = (typeof RISK_APPETITES)[number];

export const TRADING_GOALS = [
  'REGULAR_INCOME',
  'CAPITAL_GROWTH',
  'LEARN_IMPROVE',
  'ALL',
] as const;
export type TradingGoal = (typeof TRADING_GOALS)[number];

export const TIMEFRAMES = [
  '1m',
  '5m',
  '15m',
  '30m',
  '1h',
  '1D',
  '1W',
  '1M',
] as const;
export type Timeframe = (typeof TIMEFRAMES)[number];

export const FORECAST_HORIZONS = ['5m', '10m', '15m', '30m'] as const;
export type ForecastHorizon = (typeof FORECAST_HORIZONS)[number];

export const NOTIFICATION_CATEGORIES = [
  'OPPORTUNITY',
  'PRICE_ALERT',
  'RISK_ALERT',
  'POSITION_UPDATE',
  'MARKET_EVENT',
  'SYSTEM',
] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

export const DATA_PROVENANCE = ['ML_ENGINE', 'HISTORICAL_CACHE', 'DEMO'] as const;
export type DataProvenance = (typeof DATA_PROVENANCE)[number];

export interface ApiMeta {
  provenance: DataProvenance;
  asOf: string;
  isStale?: boolean;
  disclaimer?: string;
}
