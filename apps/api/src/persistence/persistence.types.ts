import type {
  AlertRuleRecord,
  BrokerConnectionRecord,
  DataPermissionSettings,
  JournalEntryRecord,
  NotificationItem,
  NotificationPreferences,
  OnboardingInput,
  PositionRecord,
  StrategyRecord,
  TradePlanRecord,
  WatchlistRecord,
} from '@trader-king/contracts';

export interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  mobileCountryCode: string;
  mobileNumber: string;
  passwordHash: string;
  verified: boolean;
  onboardingCompleted: boolean;
  experience: string;
  tradingStyle: string;
  riskAppetite: string;
  tradingGoal: string;
  displayCurrency: 'INR' | 'USD';
  timezone: string;
  defaultExchange: 'NSE' | 'BSE' | 'MCX' | 'GLOBAL';
  createdAt: string;
  updatedAt: string;
}

export interface StoredSession {
  id: string;
  userId: string;
  userAgent: string;
  ipAddress: string;
  expiresAt: string;
  revoked: boolean;
  createdAt: string;
}

export interface StoredOtpChallenge {
  id: string;
  userId?: string;
  identifier: string;
  purpose: 'REGISTER' | 'PASSWORD_RESET' | 'TWO_FACTOR';
  channel: 'EMAIL' | 'WHATSAPP_DEMO';
  codeHash: string;
  demoPlainCode: string;
  expiresAt: string;
  consumed: boolean;
  createdAt: string;
}

export interface StoredRiskPreferences {
  defaultCapitalInr: number;
  maxRiskPerTradePct: number;
  maxDailyLossPct: number;
  maxOpenPositions: number;
  requireInvalidationNote: boolean;
  blockLowRrBelow: number;
}

export interface StoredDataSource {
  id: string;
  name: string;
  provider: string;
  coverage: string;
  status: 'CONNECTED' | 'DELAYED' | 'NOT_LICENSED';
  latencyLabel: string;
  entitlementNote: string;
}

export interface StoredAuditLog {
  id: string;
  userId?: string;
  action: string;
  resource: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface UserWorkspaceData {
  onboarding: OnboardingInput;
  watchlists: WatchlistRecord[];
  tradePlans: TradePlanRecord[];
  positions: PositionRecord[];
  notifications: NotificationItem[];
  alertRules: AlertRuleRecord[];
  strategies: StrategyRecord[];
  journalEntries: JournalEntryRecord[];
  brokerConnections: BrokerConnectionRecord[];
  dataSources: StoredDataSource[];
  riskPreferences: StoredRiskPreferences;
  notificationPreferences: NotificationPreferences;
  dataPermissions: DataPermissionSettings;
}

export interface LocalStoreSnapshot {
  users: StoredUser[];
  sessions: StoredSession[];
  otpChallenges: StoredOtpChallenge[];
  workspaces: Record<string, UserWorkspaceData>;
  auditLogs: StoredAuditLog[];
}
