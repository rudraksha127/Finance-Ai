import { ForbiddenException, Injectable, Logger } from '@nestjs/common';
import type { DataProvenance, MarketExchange } from '@trader-king/contracts';
import { INSTRUMENTS_CATALOG } from '../../data/market-catalog';
import { MlBridgeService } from '../../ml-bridge/ml-bridge.service';

export type EntitlementUseCase = 'DISPLAY' | 'AI_TRAINING' | 'REDISTRIBUTION';

export interface MarketProviderAdapter {
  readonly providerId: string;
  readonly displayName: string;
  readonly supportedExchanges: MarketExchange[];
  readonly allowedUseCases: EntitlementUseCase[];
  fetchQuote(symbol: string): Promise<MarketTickEvent | null>;
}

export interface MarketTickEvent {
  providerId: string;
  symbol: string;
  exchange: MarketExchange;
  seq: number;
  lastPrice: number;
  bidPrice: number;
  askPrice: number;
  volume: number;
  openInterest?: number;
  exchangeTimestamp: string;
  providerTimestamp: string;
  receiveTimestamp: string;
  availabilityTimestamp: string;
  provenance: DataProvenance;
}

export interface IngestionHealthMetrics {
  acceptedTicks: number;
  duplicateTicksDropped: number;
  outOfOrderDropped: number;
  staleSymbolsCount: number;
  gapDetections: number;
  lastHeartbeatAt: string;
}

/**
 * Manages provider adapters, explicit data-use entitlements, real-time quote ingestion
 * with idempotent (symbol, seq, exchangeTimestamp) deduplication, out-of-order rejection,
 * gap detection, and stale-feed detection.
 */
@Injectable()
export class MarketDataProviderService {
  private readonly logger = new Logger(MarketDataProviderService.name);
  private readonly latestTickBySymbol = new Map<string, MarketTickEvent>();
  private readonly seenKeys = new Set<string>();
  private readonly lastSeqBySymbol = new Map<string, number>();
  private metrics: IngestionHealthMetrics = {
    acceptedTicks: 0,
    duplicateTicksDropped: 0,
    outOfOrderDropped: 0,
    staleSymbolsCount: 0,
    gapDetections: 0,
    lastHeartbeatAt: new Date().toISOString(),
  };

  private readonly adapters: MarketProviderAdapter[];

  constructor(private readonly mlBridge: MlBridgeService) {
    this.adapters = [
      {
        providerId: 'finance-ai-bridge',
        displayName: 'Finance-Ai FastAPI Feed Adapter',
        supportedExchanges: ['NSE', 'GLOBAL'],
        allowedUseCases: ['DISPLAY', 'AI_TRAINING'],
        fetchQuote: async (symbol: string) => {
          const candles = await this.mlBridge.fetchCandles(symbol);
          if (!candles || candles.bars.length === 0) return null;
          const last = candles.bars[candles.bars.length - 1]!;
          const now = new Date().toISOString();
          return {
            providerId: 'finance-ai-bridge',
            symbol: symbol.toUpperCase(),
            exchange: symbol === 'AAPL' ? 'GLOBAL' : 'NSE',
            seq: Date.now(),
            lastPrice: last.close,
            bidPrice: Number((last.close * 0.9995).toFixed(2)),
            askPrice: Number((last.close * 1.0005).toFixed(2)),
            volume: last.volume,
            exchangeTimestamp: last.timestamp,
            providerTimestamp: last.timestamp,
            receiveTimestamp: now,
            availabilityTimestamp: now,
            provenance: 'ML_ENGINE',
          };
        },
      },
      {
        providerId: 'demo-reference-feed',
        displayName: 'Trader King Reference Delayed/Demo Feed',
        supportedExchanges: ['NSE', 'BSE', 'MCX', 'GLOBAL'],
        allowedUseCases: ['DISPLAY'], // Never permitted for production AI training or redistribution
        fetchQuote: async (symbol: string) => {
          const inst = INSTRUMENTS_CATALOG.find(
            (i) => i.symbol === symbol.toUpperCase(),
          );
          if (!inst) return null;
          const now = new Date().toISOString();
          const prevSeq = this.lastSeqBySymbol.get(inst.symbol) ?? 0;
          return {
            providerId: 'demo-reference-feed',
            symbol: inst.symbol,
            exchange: inst.exchange,
            seq: prevSeq + 1,
            lastPrice: inst.lastPrice,
            bidPrice: Number((inst.lastPrice * 0.9994).toFixed(2)),
            askPrice: Number((inst.lastPrice * 1.0006).toFixed(2)),
            volume: inst.volume,
            openInterest: inst.oiLots,
            exchangeTimestamp: now,
            providerTimestamp: now,
            receiveTimestamp: now,
            availabilityTimestamp: now,
            provenance: 'DEMO',
          };
        },
      },
    ];
  }

  assertEntitlement(providerId: string, useCase: EntitlementUseCase): void {
    const adapter = this.adapters.find((a) => a.providerId === providerId);
    if (!adapter || !adapter.allowedUseCases.includes(useCase)) {
      throw new ForbiddenException(
        `Provider '${providerId}' does not hold licensed entitlement for '${useCase}'.`,
      );
    }
  }

  /**
   * Idempotently ingests a quote/tick event, rejecting duplicates, out-of-order
   * sequence numbers, negative/invalid prices, and recording sequence gaps.
   */
  ingestTick(tick: MarketTickEvent): { accepted: boolean; reason?: string } {
    if (!Number.isFinite(tick.lastPrice) || tick.lastPrice <= 0 || tick.volume < 0) {
      return { accepted: false, reason: 'INVALID_PRICE_OR_VOLUME' };
    }
    const dedupKey = `${tick.symbol}:${tick.seq}:${tick.exchangeTimestamp}`;
    if (this.seenKeys.has(dedupKey)) {
      this.metrics.duplicateTicksDropped += 1;
      return { accepted: false, reason: 'DUPLICATE_EVENT' };
    }

    const existing = this.latestTickBySymbol.get(tick.symbol);
    if (existing) {
      if (
        tick.seq <= existing.seq &&
        new Date(tick.exchangeTimestamp).getTime() <
          new Date(existing.exchangeTimestamp).getTime()
      ) {
        this.metrics.outOfOrderDropped += 1;
        return { accepted: false, reason: 'OUT_OF_ORDER_EVENT' };
      }
      if (tick.seq > existing.seq + 1 && tick.providerId === existing.providerId) {
        this.metrics.gapDetections += 1;
      }
    }

    this.seenKeys.add(dedupKey);
    if (this.seenKeys.size > 10_000) {
      this.seenKeys.clear();
    }
    this.lastSeqBySymbol.set(tick.symbol, tick.seq);
    this.latestTickBySymbol.set(tick.symbol, tick);
    this.metrics.acceptedTicks += 1;
    this.metrics.lastHeartbeatAt = new Date().toISOString();
    return { accepted: true };
  }

  async pullLatestQuote(symbol: string): Promise<MarketTickEvent | null> {
    for (const adapter of this.adapters) {
      try {
        const tick = await adapter.fetchQuote(symbol);
        if (tick) {
          this.ingestTick(tick);
          return tick;
        }
      } catch (err) {
        this.logger.debug(
          `Adapter ${adapter.providerId} skipped for ${symbol}: ${
            err instanceof Error ? err.message : 'unknown'
          }`,
        );
      }
    }
    return this.latestTickBySymbol.get(symbol.toUpperCase()) ?? null;
  }

  isFeedStale(symbol: string, maxAgeMs = 15 * 60_000): boolean {
    const tick = this.latestTickBySymbol.get(symbol.toUpperCase());
    if (!tick) return false;
    return Date.now() - new Date(tick.availabilityTimestamp).getTime() > maxAgeMs;
  }

  getIngestionHealth(): {
    providers: Array<{
      providerId: string;
      displayName: string;
      supportedExchanges: MarketExchange[];
      allowedUseCases: EntitlementUseCase[];
    }>;
    metrics: IngestionHealthMetrics;
  } {
    let staleCount = 0;
    for (const sym of this.latestTickBySymbol.keys()) {
      if (this.isFeedStale(sym)) staleCount += 1;
    }
    return {
      providers: this.adapters.map((a) => ({
        providerId: a.providerId,
        displayName: a.displayName,
        supportedExchanges: a.supportedExchanges,
        allowedUseCases: a.allowedUseCases,
      })),
      metrics: {
        ...this.metrics,
        staleSymbolsCount: staleCount,
      },
    };
  }
}
