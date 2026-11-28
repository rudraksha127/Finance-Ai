import { z } from 'zod';
import type { NotificationCategory } from './enums';

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  symbol?: string;
  actionHref?: string;
  severity: 'INFO' | 'POSITIVE' | 'WARNING' | 'CRITICAL';
  read: boolean;
  createdAt: string;
}

export interface AlertRuleRecord {
  id: string;
  symbol: string;
  condition: 'ABOVE_PRICE' | 'BELOW_PRICE' | 'PCT_CHANGE_UP' | 'PCT_CHANGE_DOWN' | 'AI_TRADE_SETUP' | 'RISK_WARNING';
  thresholdValue: number;
  channelInApp: boolean;
  channelEmail: boolean;
  active: boolean;
  triggeredCount: number;
  lastTriggeredAt?: string;
  createdAt: string;
}

export const createAlertRuleSchema = z.object({
  symbol: z.string().trim().min(1).max(20).toUpperCase(),
  condition: z.enum([
    'ABOVE_PRICE',
    'BELOW_PRICE',
    'PCT_CHANGE_UP',
    'PCT_CHANGE_DOWN',
    'AI_TRADE_SETUP',
    'RISK_WARNING',
  ]),
  thresholdValue: z.number().nonnegative(),
  channelInApp: z.boolean().default(true),
  channelEmail: z.boolean().default(false),
});

export const notificationPreferencesSchema = z.object({
  inAppEnabled: z.boolean(),
  browserPushEnabled: z.boolean(),
  soundEnabled: z.boolean(),
  categories: z.object({
    OPPORTUNITY: z.boolean(),
    PRICE_ALERT: z.boolean(),
    RISK_ALERT: z.boolean(),
    POSITION_UPDATE: z.boolean(),
    MARKET_EVENT: z.boolean(),
    SYSTEM: z.boolean(),
  }),
  quietHoursEnabled: z.boolean(),
  quietHoursStart: z.string(),
  quietHoursEnd: z.string(),
});

export type CreateAlertRuleInput = z.infer<typeof createAlertRuleSchema>;
export type NotificationPreferences = z.infer<typeof notificationPreferencesSchema>;
