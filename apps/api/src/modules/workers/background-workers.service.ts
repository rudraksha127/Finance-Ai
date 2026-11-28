import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { INSTRUMENTS_CATALOG } from '../../data/market-catalog';
import { PersistenceService } from '../../persistence/persistence.service';
import { MarketDataProviderService } from '../market-data/market-data-provider.service';
import { NotificationsService } from '../notifications/notifications.service';
import { FeatureEngineeringService } from '../quantitative/feature-engineering.service';
import { DecisionEngineService } from '../intelligence/decision-engine.service';
import { MpfmEngineService } from '../intelligence/mpfm-engine.service';

export interface WorkerJobStatus {
  name: string;
  runs: number;
  failures: number;
  lastRunAt: string | null;
  lastDurationMs: number;
  lastStatus: 'IDLE' | 'RUNNING' | 'SUCCEEDED' | 'FAILED';
  lastError?: string;
}

/**
 * Runs autonomous non-blocking background monitoring workflows:
 * - Market quote heartbeat & stale-feed check
 * - Automated alert-rule evaluation with idempotent deduplication
 * - Scheduled MPFM universe scan caching
 * Cleanly stops all timers on graceful application shutdown.
 */
@Injectable()
export class BackgroundWorkersService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BackgroundWorkersService.name);
  private intervalHandle: NodeJS.Timeout | null = null;
  private isShuttingDown = false;
  private readonly deliveredAlertKeys = new Set<string>();
  private readonly jobs = new Map<string, WorkerJobStatus>([
    [
      'quote-heartbeat-and-alerts',
      {
        name: 'quote-heartbeat-and-alerts',
        runs: 0,
        failures: 0,
        lastRunAt: null,
        lastDurationMs: 0,
        lastStatus: 'IDLE',
      },
    ],
    [
      'mpfm-universe-scan',
      {
        name: 'mpfm-universe-scan',
        runs: 0,
        failures: 0,
        lastRunAt: null,
        lastDurationMs: 0,
        lastStatus: 'IDLE',
      },
    ],
  ]);

  constructor(
    private readonly provider: MarketDataProviderService,
    private readonly persistence: PersistenceService,
    private readonly notifications: NotificationsService,
    private readonly featureEng: FeatureEngineeringService,
    private readonly mpfm: MpfmEngineService,
    private readonly decision: DecisionEngineService,
  ) {}

  onModuleInit(): void {
    if (process.env.NODE_ENV === 'test') return;
    // Periodic non-blocking sweep every 60 seconds
    this.intervalHandle = setInterval(() => {
      void this.runCycle();
    }, 60_000);
    // Do not keep Node event loop alive during CLI tools / short runs
    this.intervalHandle.unref();
  }

  onModuleDestroy(): void {
    this.isShuttingDown = true;
    if (this.intervalHandle) {
      clearInterval(this.intervalHandle);
      this.intervalHandle = null;
    }
  }

  getStatuses(): WorkerJobStatus[] {
    return Array.from(this.jobs.values());
  }

  async runCycle(): Promise<{ evaluatedQuotes: number; evaluatedOpportunities: number }> {
    if (this.isShuttingDown) {
      return { evaluatedQuotes: 0, evaluatedOpportunities: 0 };
    }
    const quotesCount = await this.executeJob('quote-heartbeat-and-alerts', async () => {
      let pulled = 0;
      for (const inst of INSTRUMENTS_CATALOG.slice(0, 6)) {
        const tick = await this.provider.pullLatestQuote(inst.symbol);
        if (tick) pulled += 1;
      }
      await this.evaluateAlertsIdempotently();
      return pulled;
    });

    const oppCount = await this.executeJob('mpfm-universe-scan', async () => {
      let scanned = 0;
      for (const inst of INSTRUMENTS_CATALOG.slice(0, 5)) {
        const fv = this.featureEng.buildFeatureVectorPointInTime(inst.symbol);
        const mpfmOut = await this.mpfm.runInference(fv);
        this.decision.evaluateOpportunity({
          symbol: inst.symbol,
          name: inst.name,
          exchange: inst.exchange,
          sector: inst.sector,
          changePct: inst.changePct,
          features: fv,
          mpfm: mpfmOut,
          staleFeed: this.provider.isFeedStale(inst.symbol),
        });
        scanned += 1;
      }
      return scanned;
    });

    return {
      evaluatedQuotes: quotesCount ?? 0,
      evaluatedOpportunities: oppCount ?? 0,
    };
  }

  private async evaluateAlertsIdempotently(): Promise<void> {
    const demoUser = await this.persistence.findUserByIdentifier('demo@traderking.ai');
    if (!demoUser) return;
    const ws = await this.persistence.getWorkspace(demoUser.id);
    const todayBucket = new Date().toISOString().slice(0, 13); // hourly idempotency bucket

    for (const rule of ws.alertRules) {
      if (!rule.active) continue;
      const inst = INSTRUMENTS_CATALOG.find((i) => i.symbol === rule.symbol);
      if (!inst) continue;

      let triggered = false;
      if (rule.condition === 'ABOVE_PRICE' && inst.lastPrice >= rule.thresholdValue) triggered = true;
      if (rule.condition === 'BELOW_PRICE' && inst.lastPrice <= rule.thresholdValue) triggered = true;
      if (rule.condition === 'PCT_CHANGE_UP' && inst.changePct >= rule.thresholdValue) triggered = true;
      if (rule.condition === 'PCT_CHANGE_DOWN' && inst.changePct <= -Math.abs(rule.thresholdValue)) triggered = true;

      if (!triggered) continue;
      const idempKey = `${demoUser.id}:${rule.id}:${todayBucket}`;
      if (this.deliveredAlertKeys.has(idempKey)) continue;

      this.deliveredAlertKeys.add(idempKey);
      rule.triggeredCount += 1;
      rule.lastTriggeredAt = new Date().toISOString();
      await this.notifications.createNotification(demoUser.id, {
        category: 'PRICE_ALERT',
        title: `Alert Triggered: ${rule.symbol}`,
        message: `${rule.condition.replace(/_/g, ' ')} threshold ${rule.thresholdValue} reached (LTP ${inst.lastPrice}).`,
        symbol: rule.symbol,
        actionHref: `/instruments/${rule.symbol}`,
        severity: 'POSITIVE',
      });
    }
  }

  private async executeJob<T>(name: string, fn: () => Promise<T>): Promise<T | null> {
    const status = this.jobs.get(name);
    if (!status || status.lastStatus === 'RUNNING') return null;

    status.lastStatus = 'RUNNING';
    const t0 = Date.now();
    try {
      const result = await fn();
      status.runs += 1;
      status.lastRunAt = new Date().toISOString();
      status.lastDurationMs = Date.now() - t0;
      status.lastStatus = 'SUCCEEDED';
      status.lastError = undefined;
      return result;
    } catch (err) {
      status.failures += 1;
      status.lastRunAt = new Date().toISOString();
      status.lastDurationMs = Date.now() - t0;
      status.lastStatus = 'FAILED';
      status.lastError = err instanceof Error ? err.message : 'Unknown worker error';
      this.logger.warn(`Background worker ${name} failed: ${status.lastError}`);
      return null;
    }
  }
}
