import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  DataPermissionSettings,
  UpdateProfileInput,
  UpdateRiskPreferencesInput,
} from '@trader-king/contracts';
import { MlBridgeService } from '../../ml-bridge/ml-bridge.service';
import { PersistenceService } from '../../persistence/persistence.service';

@Injectable()
export class SettingsService {
  constructor(
    private readonly persistence: PersistenceService,
    private readonly mlBridge: MlBridgeService,
  ) {}

  async getProfile(userId: string) {
    const user = await this.persistence.findUserById(userId);
    if (!user) throw new NotFoundException('User not found');
    const ws = await this.persistence.getWorkspace(userId);
    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        mobileCountryCode: user.mobileCountryCode,
        mobileNumber: user.mobileNumber,
        experience: user.experience,
        tradingStyle: user.tradingStyle,
        riskAppetite: user.riskAppetite,
        tradingGoal: user.tradingGoal,
        displayCurrency: user.displayCurrency,
        timezone: user.timezone,
        defaultExchange: user.defaultExchange,
      },
      riskPreferences: ws.riskPreferences,
      dataPermissions: ws.dataPermissions,
    };
  }

  async updateProfile(userId: string, input: UpdateProfileInput) {
    const updated = await this.persistence.updateUser(userId, {
      fullName: input.fullName,
      displayCurrency: input.displayCurrency,
      timezone: input.timezone,
      defaultExchange: input.defaultExchange,
      tradingStyle: input.tradingStyle,
      riskAppetite: input.riskAppetite,
    });
    if (!updated) throw new NotFoundException('User not found');
    await this.persistence.recordAudit({
      userId,
      action: 'PROFILE_UPDATED',
      resource: 'user',
      metadata: { displayCurrency: input.displayCurrency, defaultExchange: input.defaultExchange },
    });
    return updated;
  }

  async listBrokers(userId: string) {
    const ws = await this.persistence.getWorkspace(userId);
    return ws.brokerConnections;
  }

  async toggleBrokerSync(userId: string, brokerId: string, mode: 'READ_ONLY_SYNC' | 'DISCONNECTED') {
    const ws = await this.persistence.saveWorkspace(userId, (workspace) => {
      const target = workspace.brokerConnections.find((b) => b.id === brokerId);
      if (!target) {
        throw new NotFoundException(`Broker connection ${brokerId} not found`);
      }
      target.mode = mode;
      target.autoOrderExecutionAllowed = false;
      if (mode === 'READ_ONLY_SYNC') {
        target.maskedAccountId = target.maskedAccountId === 'Not connected' ? 'UP••••9104' : target.maskedAccountId;
        target.lastSyncedAt = new Date().toISOString();
      }
    });
    return ws.brokerConnections;
  }

  async listDataSources(userId: string) {
    const ws = await this.persistence.getWorkspace(userId);
    const mlStatus = await this.mlBridge.getStatus();
    return ws.dataSources.map((src) =>
      src.id === 'ds_ml_engine'
        ? {
            ...src,
            status: mlStatus.connected ? ('CONNECTED' as const) : ('DELAYED' as const),
            latencyLabel: mlStatus.connected ? '~8ms live' : 'Offline (Demo fallback)',
          }
        : src,
    );
  }

  async getRiskPreferences(userId: string) {
    const ws = await this.persistence.getWorkspace(userId);
    return ws.riskPreferences;
  }

  async updateRiskPreferences(userId: string, input: UpdateRiskPreferencesInput) {
    const ws = await this.persistence.saveWorkspace(userId, (workspace) => {
      workspace.riskPreferences = { ...input };
    });
    return ws.riskPreferences;
  }

  async listSessions(userId: string, currentSessionId: string) {
    const sessions = await this.persistence.listUserSessions(userId);
    return sessions.map((s) => ({
      ...s,
      isCurrent: s.id === currentSessionId,
    }));
  }

  async revokeSession(userId: string, sessionId: string) {
    const sessions = await this.persistence.listUserSessions(userId);
    if (!sessions.some((s) => s.id === sessionId)) {
      throw new NotFoundException('Session not found');
    }
    await this.persistence.revokeSession(sessionId);
    return { revoked: true, sessionId };
  }

  async getDataPermissions(userId: string) {
    const ws = await this.persistence.getWorkspace(userId);
    return ws.dataPermissions;
  }

  async updateDataPermissions(userId: string, input: DataPermissionSettings) {
    const ws = await this.persistence.saveWorkspace(userId, (workspace) => {
      workspace.dataPermissions = input;
    });
    return ws.dataPermissions;
  }

  async exportWorkspace(userId: string) {
    const user = await this.persistence.findUserById(userId);
    const ws = await this.persistence.getWorkspace(userId);
    return {
      exportedAt: new Date().toISOString(),
      account: user ? { id: user.id, fullName: user.fullName, email: user.email } : null,
      watchlists: ws.watchlists,
      tradePlans: ws.tradePlans,
      journalEntries: ws.journalEntries,
      riskPreferences: ws.riskPreferences,
    };
  }
}
