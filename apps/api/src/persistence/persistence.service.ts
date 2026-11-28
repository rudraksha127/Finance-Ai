import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import { buildInitialWorkspace, buildSeedDemoUser } from './seed-data';
import type {
  LocalStoreSnapshot,
  StoredAuditLog,
  StoredOtpChallenge,
  StoredSession,
  StoredUser,
  UserWorkspaceData,
} from './persistence.types';

/**
 * Unified persistence gateway supporting PostgreSQL via Prisma when
 * PERSISTENCE_MODE=postgres and a valid DATABASE_URL is provisioned, and
 * seamlessly falling back to an atomic local JSON store when Postgres is absent.
 */
@Injectable()
export class PersistenceService implements OnModuleInit {
  private readonly logger = new Logger(PersistenceService.name);
  private readonly storePath = path.resolve(process.cwd(), '.local-data', 'store.json');
  private prisma: PrismaClient | null = null;
  private mode: 'postgres' | 'local' = 'local';
  private snapshot: LocalStoreSnapshot = {
    users: [],
    sessions: [],
    otpChallenges: [],
    workspaces: {},
    auditLogs: [],
  };

  async onModuleInit(): Promise<void> {
    const requestedMode = (process.env.PERSISTENCE_MODE || 'local').toLowerCase();
    if (requestedMode === 'postgres' && process.env.DATABASE_URL) {
      try {
        this.prisma = new PrismaClient();
        await this.prisma.$connect();
        this.mode = 'postgres';
        this.logger.log('Connected to PostgreSQL via Prisma.');
        return;
      } catch (err) {
        this.logger.warn(
          `PostgreSQL unavailable (${err instanceof Error ? err.message : 'unknown error'}); falling back to local dev store.`,
        );
        this.prisma = null;
      }
    }

    this.mode = 'local';
    this.loadOrInitializeLocalStore();
  }

  getPersistenceInfo(): { mode: 'postgres' | 'local'; storePath?: string } {
    return this.mode === 'postgres'
      ? { mode: 'postgres' }
      : { mode: 'local', storePath: this.storePath };
  }

  private loadOrInitializeLocalStore(): void {
    const dir = path.dirname(this.storePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(this.storePath)) {
      try {
        const raw = fs.readFileSync(this.storePath, 'utf-8');
        this.snapshot = JSON.parse(raw) as LocalStoreSnapshot;
        if (!this.snapshot.users.some((u) => u.email === 'demo@traderking.ai')) {
          this.seedDemoUser();
        }
        return;
      } catch {
        this.logger.warn('Corrupt local store detected; re-initializing clean dev store.');
      }
    }

    this.snapshot = {
      users: [],
      sessions: [],
      otpChallenges: [],
      workspaces: {},
      auditLogs: [],
    };
    this.seedDemoUser();
  }

  private seedDemoUser(): void {
    const demoUser = buildSeedDemoUser();
    this.snapshot.users.push(demoUser);
    this.snapshot.workspaces[demoUser.id] = buildInitialWorkspace(demoUser.id);
    this.flushLocal();
  }

  private flushLocal(): void {
    const dir = path.dirname(this.storePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmp = `${this.storePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.snapshot, null, 2), 'utf-8');
    fs.renameSync(tmp, this.storePath);
  }

  // --- Users ---
  async findUserByIdentifier(identifier: string): Promise<StoredUser | null> {
    const normalized = identifier.trim().toLowerCase();
    if (this.prisma) {
      const u = await this.prisma.user.findFirst({
        where: {
          OR: [
            { email: { equals: normalized, mode: 'insensitive' } },
            { mobileNumber: identifier.trim() },
          ],
        },
      });
      return u ? this.mapPrismaUser(u) : null;
    }

    return (
      this.snapshot.users.find(
        (u) =>
          u.email.toLowerCase() === normalized ||
          u.mobileNumber === identifier.trim() ||
          u.fullName.toLowerCase() === normalized,
      ) ?? null
    );
  }

  async findUserById(userId: string): Promise<StoredUser | null> {
    if (this.prisma) {
      const u = await this.prisma.user.findUnique({ where: { id: userId } });
      return u ? this.mapPrismaUser(u) : null;
    }
    return this.snapshot.users.find((u) => u.id === userId) ?? null;
  }

  async createUser(user: StoredUser): Promise<StoredUser> {
    if (this.prisma) {
      const created = await this.prisma.user.create({
        data: {
          id: user.id,
          fullName: user.fullName,
          email: user.email.toLowerCase(),
          mobileCountryCode: user.mobileCountryCode,
          mobileNumber: user.mobileNumber,
          passwordHash: user.passwordHash,
          verified: user.verified,
          onboardingCompleted: user.onboardingCompleted,
          experience: user.experience,
          tradingStyle: user.tradingStyle,
          riskAppetite: user.riskAppetite,
          tradingGoal: user.tradingGoal,
          displayCurrency: user.displayCurrency,
          timezone: user.timezone,
          defaultExchange: user.defaultExchange,
        },
      });
      return this.mapPrismaUser(created);
    }

    this.snapshot.users.push(user);
    this.snapshot.workspaces[user.id] = buildInitialWorkspace(user.id);
    this.flushLocal();
    return user;
  }

  async updateUser(userId: string, patch: Partial<StoredUser>): Promise<StoredUser | null> {
    if (this.prisma) {
      const updated = await this.prisma.user.update({
        where: { id: userId },
        data: {
          ...(patch.fullName !== undefined ? { fullName: patch.fullName } : {}),
          ...(patch.passwordHash !== undefined ? { passwordHash: patch.passwordHash } : {}),
          ...(patch.verified !== undefined ? { verified: patch.verified } : {}),
          ...(patch.onboardingCompleted !== undefined
            ? { onboardingCompleted: patch.onboardingCompleted }
            : {}),
          ...(patch.tradingStyle !== undefined ? { tradingStyle: patch.tradingStyle } : {}),
          ...(patch.riskAppetite !== undefined ? { riskAppetite: patch.riskAppetite } : {}),
          ...(patch.tradingGoal !== undefined ? { tradingGoal: patch.tradingGoal } : {}),
          ...(patch.displayCurrency !== undefined ? { displayCurrency: patch.displayCurrency } : {}),
          ...(patch.timezone !== undefined ? { timezone: patch.timezone } : {}),
          ...(patch.defaultExchange !== undefined ? { defaultExchange: patch.defaultExchange } : {}),
        },
      });
      return this.mapPrismaUser(updated);
    }

    const idx = this.snapshot.users.findIndex((u) => u.id === userId);
    if (idx === -1) return null;
    const existing = this.snapshot.users[idx]!;
    const updated: StoredUser = {
      ...existing,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.snapshot.users[idx] = updated;
    this.flushLocal();
    return updated;
  }

  // --- Sessions ---
  async createSession(session: StoredSession): Promise<StoredSession> {
    if (this.prisma) {
      await this.prisma.userSession.create({
        data: {
          id: session.id,
          userId: session.userId,
          userAgent: session.userAgent,
          ipAddress: session.ipAddress,
          expiresAt: new Date(session.expiresAt),
          revoked: session.revoked,
        },
      });
      return session;
    }
    this.snapshot.sessions.push(session);
    this.flushLocal();
    return session;
  }

  async findSessionById(sessionId: string): Promise<StoredSession | null> {
    if (this.prisma) {
      const s = await this.prisma.userSession.findUnique({ where: { id: sessionId } });
      return s
        ? {
            id: s.id,
            userId: s.userId,
            userAgent: s.userAgent,
            ipAddress: s.ipAddress,
            expiresAt: s.expiresAt.toISOString(),
            revoked: s.revoked,
            createdAt: s.createdAt.toISOString(),
          }
        : null;
    }
    return this.snapshot.sessions.find((s) => s.id === sessionId) ?? null;
  }

  async listUserSessions(userId: string): Promise<StoredSession[]> {
    if (this.prisma) {
      const rows = await this.prisma.userSession.findMany({
        where: { userId, revoked: false },
        orderBy: { createdAt: 'desc' },
      });
      return rows.map((s) => ({
        id: s.id,
        userId: s.userId,
        userAgent: s.userAgent,
        ipAddress: s.ipAddress,
        expiresAt: s.expiresAt.toISOString(),
        revoked: s.revoked,
        createdAt: s.createdAt.toISOString(),
      }));
    }
    return this.snapshot.sessions.filter((s) => s.userId === userId && !s.revoked);
  }

  async revokeSession(sessionId: string): Promise<void> {
    if (this.prisma) {
      await this.prisma.userSession.updateMany({
        where: { id: sessionId },
        data: { revoked: true },
      });
      return;
    }
    const target = this.snapshot.sessions.find((s) => s.id === sessionId);
    if (target) {
      target.revoked = true;
      this.flushLocal();
    }
  }

  // --- OTP Challenges ---
  async createOtpChallenge(challenge: StoredOtpChallenge): Promise<StoredOtpChallenge> {
    if (this.prisma) {
      await this.prisma.otpChallenge.create({
        data: {
          id: challenge.id,
          userId: challenge.userId ?? null,
          identifier: challenge.identifier,
          purpose: challenge.purpose,
          channel: challenge.channel,
          codeHash: challenge.codeHash,
          expiresAt: new Date(challenge.expiresAt),
          consumed: challenge.consumed,
        },
      });
      return challenge;
    }
    this.snapshot.otpChallenges.push(challenge);
    this.flushLocal();
    return challenge;
  }

  async findLatestOtpChallenge(
    identifier: string,
    purpose: StoredOtpChallenge['purpose'],
  ): Promise<StoredOtpChallenge | null> {
    const normalized = identifier.trim().toLowerCase();
    if (this.prisma) {
      const row = await this.prisma.otpChallenge.findFirst({
        where: {
          identifier: { equals: normalized, mode: 'insensitive' },
          purpose,
          consumed: false,
        },
        orderBy: { createdAt: 'desc' },
      });
      if (!row) return null;
      return {
        id: row.id,
        userId: row.userId ?? undefined,
        identifier: row.identifier,
        purpose: row.purpose as StoredOtpChallenge['purpose'],
        channel: (row.channel as StoredOtpChallenge['channel']) || 'EMAIL',
        codeHash: row.codeHash,
        demoPlainCode: '',
        expiresAt: row.expiresAt.toISOString(),
        consumed: row.consumed,
        createdAt: row.createdAt.toISOString(),
      };
    }
    const matches = this.snapshot.otpChallenges
      .filter(
        (c) =>
          c.identifier.toLowerCase() === normalized &&
          c.purpose === purpose &&
          !c.consumed,
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return matches[0] ?? null;
  }

  async consumeOtpChallenge(id: string): Promise<void> {
    if (this.prisma) {
      await this.prisma.otpChallenge.updateMany({
        where: { id },
        data: { consumed: true },
      });
      return;
    }
    const target = this.snapshot.otpChallenges.find((c) => c.id === id);
    if (target) {
      target.consumed = true;
      this.flushLocal();
    }
  }

  // --- Workspaces ---
  async getWorkspace(userId: string): Promise<UserWorkspaceData> {
    if (this.prisma) {
      const defaults = buildInitialWorkspace(userId);
      const [
        onboarding,
        watchlists,
        tradePlans,
        positions,
        notifications,
        alertRules,
        strategies,
        journalEntries,
        brokers,
        riskPref,
        notifPref,
        dataPerm,
      ] = await Promise.all([
        this.prisma.onboardingProfile.findUnique({ where: { userId } }),
        this.prisma.watchlist.findMany({ where: { userId }, include: { items: { orderBy: { sortOrder: 'asc' } } } }),
        this.prisma.tradePlan.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
        this.prisma.position.findMany({ where: { userId, closedAt: null } }),
        this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 200 }),
        this.prisma.alertRule.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
        this.prisma.strategy.findMany({ where: { userId }, orderBy: { updatedAt: 'desc' } }),
        this.prisma.journalEntry.findMany({ where: { userId }, orderBy: { tradeDate: 'desc' } }),
        this.prisma.brokerConnection.findMany({ where: { userId } }),
        this.prisma.riskPreference.findUnique({ where: { userId } }),
        this.prisma.notificationPreference.findUnique({ where: { userId } }),
        this.prisma.dataPermission.findUnique({ where: { userId } }),
      ]);

      return {
        ...defaults,
        ...(onboarding
          ? {
              onboarding: {
                step: onboarding.step,
                markets: onboarding.markets as UserWorkspaceData['onboarding']['markets'],
                segments: onboarding.segments,
                preferredTimeframes: onboarding.preferredTimeframes as UserWorkspaceData['onboarding']['preferredTimeframes'],
                notificationsEnabled: onboarding.notificationsEnabled,
                defaultCapitalInr: Number(onboarding.defaultCapitalInr),
                maxRiskPerTradePct: Number(onboarding.maxRiskPerTradePct),
                completed: onboarding.completed,
                tradingStyle: defaults.onboarding.tradingStyle,
                riskAppetite: defaults.onboarding.riskAppetite,
                tradingGoal: defaults.onboarding.tradingGoal,
              },
            }
          : {}),
        ...(watchlists.length > 0
          ? {
              watchlists: watchlists.map((w) => ({
                id: w.id,
                name: w.name,
                description: w.description,
                isPrimary: w.isPrimary,
                tags: w.tags,
                symbols: w.items.map((i) => i.symbol),
                sharingMode: (w.sharingMode as 'PRIVATE' | 'READONLY_LINK') || 'PRIVATE',
                rules: Array.isArray(w.rules) ? (w.rules as never[]) : [],
                createdAt: w.createdAt.toISOString(),
                updatedAt: w.updatedAt.toISOString(),
              })),
            }
          : {}),
        ...(tradePlans.length > 0
          ? {
              tradePlans: tradePlans.map((p) => ({
                id: p.id,
                symbol: p.symbol,
                opportunityId: p.opportunityId ?? undefined,
                direction: p.direction as 'BULLISH' | 'BEARISH',
                decisionAtPlan: p.decisionAtPlan,
                entryPrice: Number(p.entryPrice),
                entryRangeLow: Number(p.entryRangeLow),
                entryRangeHigh: Number(p.entryRangeHigh),
                targetPrice: Number(p.targetPrice),
                stopLoss: Number(p.stopLoss),
                recommendedQuantity: p.recommendedQuantity,
                riskRewardRatio: Number(p.riskRewardRatio),
                riskAmount: Number(p.riskAmount),
                positionExposure: Number(p.positionExposure),
                status: p.status as UserWorkspaceData['tradePlans'][number]['status'],
                notes: p.notes,
                invalidationRule: p.invalidationRule,
                createdAt: p.createdAt.toISOString(),
                expiresAt: p.expiresAt.toISOString(),
              })),
            }
          : {}),
        ...(Array.isArray(positions) && positions.length > 0
          ? {
              positions: positions.map((pos: {
                id: string;
                symbol: string;
                name: string;
                side: string;
                quantity: number;
                avgEntryPrice: unknown;
                stopLoss: unknown;
                targetPrice: unknown;
                aiMonitorStatus: 'TRADE' | 'WAIT' | 'NO_TRADE';
                aiMonitorNote: string;
                openedAt: Date;
              }) => ({
                id: pos.id,
                symbol: pos.symbol,
                name: pos.name,
                side: (pos.side as 'LONG' | 'SHORT') || 'LONG',
                quantity: pos.quantity,
                avgEntryPrice: Number(pos.avgEntryPrice),
                currentPrice: Number(pos.avgEntryPrice),
                stopLoss: Number(pos.stopLoss),
                targetPrice: Number(pos.targetPrice),
                unrealizedPnl: 0,
                unrealizedPnlPct: 0,
                aiMonitorStatus: pos.aiMonitorStatus,
                aiMonitorNote: pos.aiMonitorNote,
                openedAt: pos.openedAt.toISOString(),
              })),
            }
          : {}),
        ...(notifications.length > 0
          ? {
              notifications: notifications.map((n) => ({
                id: n.id,
                category: n.category as UserWorkspaceData['notifications'][number]['category'],
                title: n.title,
                message: n.message,
                symbol: n.symbol ?? undefined,
                actionHref: n.actionHref ?? undefined,
                severity: n.severity,
                read: n.read,
                createdAt: n.createdAt.toISOString(),
              })),
            }
          : {}),
        ...(alertRules.length > 0
          ? {
              alertRules: alertRules.map((a) => ({
                id: a.id,
                symbol: a.symbol,
                condition: a.condition as UserWorkspaceData['alertRules'][number]['condition'],
                thresholdValue: Number(a.thresholdValue),
                channelInApp: a.channelInApp,
                channelEmail: a.channelEmail,
                active: a.active,
                triggeredCount: a.triggeredCount,
                lastTriggeredAt: a.lastTriggeredAt?.toISOString(),
                createdAt: a.createdAt.toISOString(),
              })),
            }
          : {}),
        ...(strategies.length > 0
          ? {
              strategies: strategies.map((s) => ({
                id: s.id,
                name: s.name,
                category: s.category as UserWorkspaceData['strategies'][number]['category'],
                timeframe: s.timeframe,
                description: s.description,
                entryRules: s.entryRules,
                exitRules: s.exitRules,
                riskRules: s.riskRules,
                winRatePct: 55,
                profitFactor: 1.7,
                maxDrawdownPct: 6.5,
                sharpeRatio: 1.4,
                status: (s.status as 'LIBRARY' | 'CUSTOM') || 'CUSTOM',
                updatedAt: s.updatedAt.toISOString(),
              })),
            }
          : {}),
        ...(journalEntries.length > 0
          ? {
              journalEntries: journalEntries.map((j) => ({
                id: j.id,
                symbol: j.symbol,
                direction: j.direction as 'BULLISH' | 'BEARISH',
                strategyName: j.strategyName,
                entryPrice: Number(j.entryPrice),
                exitPrice: Number(j.exitPrice),
                quantity: j.quantity,
                pnl: Number(j.pnl),
                pnlPct: Number(j.pnlPct),
                outcome: j.outcome as 'WIN' | 'LOSS' | 'BREAKEVEN',
                entryReason: j.entryReason,
                exitReason: j.exitReason,
                mistakeTags: j.mistakeTags,
                followedPlan: j.followedPlan,
                aiPredictedDirection: j.aiPredictedDirection ?? undefined,
                aiReviewSummary: j.aiReviewSummary,
                improvementAction: j.improvementAction,
                tradeDate: j.tradeDate.toISOString(),
                createdAt: j.createdAt.toISOString(),
              })),
            }
          : {}),
        ...(brokers.length > 0
          ? {
              brokerConnections: brokers.map((b) => ({
                id: b.id,
                broker: b.broker as UserWorkspaceData['brokerConnections'][number]['broker'],
                displayName: b.displayName,
                mode: (b.mode as 'READ_ONLY_SYNC' | 'DISCONNECTED') || 'READ_ONLY_SYNC',
                maskedAccountId: b.maskedAccountId,
                autoOrderExecutionAllowed: false as const,
                lastSyncedAt: b.lastSyncedAt?.toISOString(),
              })),
            }
          : {}),
        ...(riskPref
          ? {
              riskPreferences: {
                defaultCapitalInr: Number(riskPref.defaultCapitalInr),
                maxRiskPerTradePct: Number(riskPref.maxRiskPerTradePct),
                maxDailyLossPct: Number(riskPref.maxDailyLossPct),
                maxOpenPositions: riskPref.maxOpenPositions,
                requireInvalidationNote: riskPref.requireInvalidationNote,
                blockLowRrBelow: Number(riskPref.blockLowRrBelow),
              },
            }
          : {}),
        ...(notifPref
          ? {
              notificationPreferences: {
                inAppEnabled: notifPref.inAppEnabled,
                browserPushEnabled: notifPref.browserPushEnabled,
                soundEnabled: notifPref.soundEnabled,
                categories: notifPref.categories as UserWorkspaceData['notificationPreferences']['categories'],
                quietHoursEnabled: notifPref.quietHoursEnabled,
                quietHoursStart: notifPref.quietHoursStart,
                quietHoursEnd: notifPref.quietHoursEnd,
              },
            }
          : {}),
        ...(dataPerm
          ? {
              dataPermissions: {
                allowAiAnalysisHistory: dataPerm.allowAiAnalysisHistory,
                allowJournalLearningInsights: dataPerm.allowJournalLearningInsights,
                allowAnonTelemetry: dataPerm.allowAnonTelemetry,
                exportFormat: (dataPerm.exportFormat as 'JSON' | 'CSV') || 'JSON',
              },
            }
          : {}),
      };
    }

    if (!this.snapshot.workspaces[userId]) {
      this.snapshot.workspaces[userId] = buildInitialWorkspace(userId);
      if (this.mode === 'local') {
        this.flushLocal();
      }
    }
    return this.snapshot.workspaces[userId]!;
  }

  async saveWorkspace(userId: string, updater: (ws: UserWorkspaceData) => void): Promise<UserWorkspaceData> {
    const ws = await this.getWorkspace(userId);
    updater(ws);
    if (this.prisma) {
      await this.prisma.riskPreference.upsert({
        where: { userId },
        update: ws.riskPreferences,
        create: { userId, ...ws.riskPreferences },
      });
      await this.prisma.dataPermission.upsert({
        where: { userId },
        update: ws.dataPermissions,
        create: { userId, ...ws.dataPermissions },
      });
      return ws;
    }
    if (this.mode === 'local') {
      this.flushLocal();
    }
    return ws;
  }

  // --- Audit Logs ---
  async recordAudit(entry: Omit<StoredAuditLog, 'id' | 'createdAt'>): Promise<void> {
    const record: StoredAuditLog = {
      id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      ...entry,
      createdAt: new Date().toISOString(),
    };
    if (this.prisma) {
      try {
        await this.prisma.auditLog.create({
          data: {
            id: record.id,
            userId: record.userId ?? null,
            action: record.action,
            resource: record.resource,
            metadata: record.metadata as object,
          },
        });
      } catch {
        // Non-blocking audit failure
      }
      return;
    }
    this.snapshot.auditLogs.push(record);
    if (this.snapshot.auditLogs.length > 500) {
      this.snapshot.auditLogs = this.snapshot.auditLogs.slice(-500);
    }
    this.flushLocal();
  }

  private mapPrismaUser(u: {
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
    displayCurrency: string;
    timezone: string;
    defaultExchange: string;
    createdAt: Date;
    updatedAt: Date;
  }): StoredUser {
    return {
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      mobileCountryCode: u.mobileCountryCode,
      mobileNumber: u.mobileNumber,
      passwordHash: u.passwordHash,
      verified: u.verified,
      onboardingCompleted: u.onboardingCompleted,
      experience: u.experience,
      tradingStyle: u.tradingStyle,
      riskAppetite: u.riskAppetite,
      tradingGoal: u.tradingGoal,
      displayCurrency: (u.displayCurrency as 'INR' | 'USD') || 'INR',
      timezone: u.timezone,
      defaultExchange: (u.defaultExchange as 'NSE' | 'BSE' | 'MCX' | 'GLOBAL') || 'NSE',
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    };
  }
}
