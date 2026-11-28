import { Injectable, Logger } from '@nestjs/common';
import type { DataProvenance, DecisionState } from '@trader-king/contracts';

interface FastApiHealth {
  status: string;
  model_loaded: boolean;
  model_version: string | null;
  mode: string;
}

interface FastApiCandleResponse {
  ticker: string;
  rows?: Array<{
    timestamp: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }>;
}

/**
 * Bridges NestJS to the existing Python FastAPI inference & research API
 * from rudraksha127/Finance-Ai when running locally. Never fabricates live signals;
 * clearly tags provenance as ML_ENGINE vs DEMO when the FastAPI process is offline.
 */
@Injectable()
export class MlBridgeService {
  private readonly logger = new Logger(MlBridgeService.name);
  private readonly baseUrl = process.env.ML_ENGINE_URL || 'http://127.0.0.1:8000';
  private readonly timeoutMs = Number(process.env.ML_ENGINE_TIMEOUT_MS || 2000);

  private async fetchJson<T>(path: string): Promise<T | null> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await fetch(`${this.baseUrl}${path}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async getStatus(): Promise<{ connected: boolean; provenance: DataProvenance; detail: FastApiHealth | null }> {
    const health = await this.fetchJson<FastApiHealth>('/health');
    if (health && health.status) {
      return { connected: true, provenance: 'ML_ENGINE', detail: health };
    }
    this.logger.debug('Finance-Ai FastAPI service offline; serving labelled demo intelligence.');
    return { connected: false, provenance: 'DEMO', detail: null };
  }

  async fetchCandles(symbol: string): Promise<{
    provenance: DataProvenance;
    bars: Array<{ timestamp: string; open: number; high: number; low: number; close: number; volume: number }>;
  } | null> {
    const data = await this.fetchJson<FastApiCandleResponse>(`/candles/${encodeURIComponent(symbol)}`);
    if (data && Array.isArray(data.rows) && data.rows.length > 0) {
      return { provenance: 'ML_ENGINE', bars: data.rows };
    }
    return null;
  }

  async fetchResearchArtifacts(): Promise<{
    connected: boolean;
    models: unknown[];
    backtests: unknown[];
    experiments: unknown[];
  }> {
    const [models, backtests, experiments] = await Promise.all([
      this.fetchJson<unknown[]>('/models'),
      this.fetchJson<unknown[]>('/backtests'),
      this.fetchJson<unknown[]>('/experiments'),
    ]);
    return {
      connected: Boolean(models || backtests || experiments),
      models: models ?? [],
      backtests: backtests ?? [],
      experiments: experiments ?? [],
    };
  }

  /**
   * Maps Finance-Ai DecisionOutput signals ('BUY' | 'SELL' | 'NO_TRADE') to
   * Trader King human-decision product states ('TRADE' | 'WAIT' | 'NO_TRADE').
   */
  mapExternalSignal(signal: string, confidence: number): DecisionState {
    if (signal === 'NO_TRADE') return 'NO_TRADE';
    if ((signal === 'BUY' || signal === 'SELL') && confidence >= 0.6) return 'TRADE';
    return 'WAIT';
  }
}
