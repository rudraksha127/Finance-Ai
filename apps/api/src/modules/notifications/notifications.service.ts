import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  AlertRuleRecord,
  CreateAlertRuleInput,
  NotificationItem,
  NotificationPreferences,
} from '@trader-king/contracts';
import { PersistenceService } from '../../persistence/persistence.service';
import { RealtimeGateway } from '../../realtime/realtime.gateway';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly persistence: PersistenceService,
    private readonly realtime: RealtimeGateway,
  ) {}

  async listNotifications(
    userId: string,
    filters: { category?: string; unreadOnly?: boolean },
  ): Promise<{ items: NotificationItem[]; unreadCount: number }> {
    const ws = await this.persistence.getWorkspace(userId);
    const unreadCount = ws.notifications.filter((n) => !n.read).length;
    const items = ws.notifications.filter((n) => {
      if (filters.category && filters.category !== 'ALL' && n.category !== filters.category) {
        return false;
      }
      if (filters.unreadOnly && n.read) {
        return false;
      }
      return true;
    });
    return { items, unreadCount };
  }

  async createNotification(
    userId: string,
    input: Omit<NotificationItem, 'id' | 'read' | 'createdAt'>,
  ): Promise<NotificationItem> {
    const item: NotificationItem = {
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ...input,
      read: false,
      createdAt: new Date().toISOString(),
    };
    await this.persistence.saveWorkspace(userId, (ws) => {
      ws.notifications.unshift(item);
      if (ws.notifications.length > 200) {
        ws.notifications = ws.notifications.slice(0, 200);
      }
    });
    this.realtime.emitNotification(userId, item);
    return item;
  }

  async markRead(userId: string, notificationId: string, read: boolean): Promise<NotificationItem> {
    let target: NotificationItem | undefined;
    await this.persistence.saveWorkspace(userId, (ws) => {
      const found = ws.notifications.find((n) => n.id === notificationId);
      if (found) {
        found.read = read;
        target = found;
      }
    });
    if (!target) {
      throw new NotFoundException('Notification not found');
    }
    return target;
  }

  async markAllRead(userId: string): Promise<{ updated: number }> {
    let updated = 0;
    await this.persistence.saveWorkspace(userId, (ws) => {
      for (const item of ws.notifications) {
        if (!item.read) {
          item.read = true;
          updated++;
        }
      }
    });
    return { updated };
  }

  async dismissNotification(userId: string, notificationId: string): Promise<{ deleted: boolean }> {
    let removed = false;
    await this.persistence.saveWorkspace(userId, (ws) => {
      const before = ws.notifications.length;
      ws.notifications = ws.notifications.filter((n) => n.id !== notificationId);
      removed = ws.notifications.length < before;
    });
    if (!removed) throw new NotFoundException('Notification not found');
    return { deleted: true };
  }

  async listAlerts(userId: string): Promise<AlertRuleRecord[]> {
    const ws = await this.persistence.getWorkspace(userId);
    return ws.alertRules;
  }

  async createAlert(userId: string, input: CreateAlertRuleInput): Promise<AlertRuleRecord> {
    const rule: AlertRuleRecord = {
      id: `ar_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      symbol: input.symbol,
      condition: input.condition,
      thresholdValue: input.thresholdValue,
      channelInApp: input.channelInApp,
      channelEmail: input.channelEmail,
      active: true,
      triggeredCount: 0,
      createdAt: new Date().toISOString(),
    };
    await this.persistence.saveWorkspace(userId, (ws) => {
      ws.alertRules.unshift(rule);
    });
    await this.createNotification(userId, {
      category: 'SYSTEM',
      title: `Alert Rule Created: ${rule.symbol}`,
      message: `Monitoring ${rule.condition.replace(/_/g, ' ')} @ ${rule.thresholdValue}.`,
      symbol: rule.symbol,
      actionHref: '/alerts',
      severity: 'INFO',
    });
    return rule;
  }

  async toggleAlert(userId: string, ruleId: string, active: boolean): Promise<AlertRuleRecord> {
    let updated: AlertRuleRecord | undefined;
    await this.persistence.saveWorkspace(userId, (ws) => {
      const found = ws.alertRules.find((r) => r.id === ruleId);
      if (found) {
        found.active = active;
        updated = found;
      }
    });
    if (!updated) throw new NotFoundException('Alert rule not found');
    return updated;
  }

  async deleteAlert(userId: string, ruleId: string): Promise<{ deleted: boolean }> {
    let deleted = false;
    await this.persistence.saveWorkspace(userId, (ws) => {
      const before = ws.alertRules.length;
      ws.alertRules = ws.alertRules.filter((r) => r.id !== ruleId);
      deleted = ws.alertRules.length < before;
    });
    if (!deleted) throw new NotFoundException('Alert rule not found');
    return { deleted: true };
  }

  async getPreferences(userId: string): Promise<NotificationPreferences> {
    const ws = await this.persistence.getWorkspace(userId);
    return ws.notificationPreferences;
  }

  async updatePreferences(
    userId: string,
    prefs: NotificationPreferences,
  ): Promise<NotificationPreferences> {
    const ws = await this.persistence.saveWorkspace(userId, (draft) => {
      draft.notificationPreferences = prefs;
    });
    return ws.notificationPreferences;
  }
}
