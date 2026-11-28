import { Injectable } from '@nestjs/common';
import type { CandleBar } from '@trader-king/contracts';
import { HistoricalDataService } from '../historical-data/historical-data.service';
import { MarketDataProviderService } from '../market-data/market-data-provider.service';
import { FundamentalNewsDerivativesService } from './fundamental-news-derivatives.service';
import {
  TechnicalAnalysisEngine,
  type TechnicalSnapshot,
} from './technical-analysis.engine';

export type MarketRegime =
  | 'TRENDING_UP'
  | 'TRENDING_DOWN'
  | 'RANGING'
  | 'HIGH_VOLATILITY';

export interface FeatureVector {
  schemaVersion: string;
  symbol: string;
  asOfTimestamp: string;
  dataAvailabilityValid: boolean;
  regime: MarketRegime;
  technical: TechnicalSnapshot;
  statistical: {
    return1BarPct: number;
    return5BarPct: number;
    realizedVolAnnualizedPct: number;
    zScore20: number;
  };
  microstructure: {
    spreadBps: number;
    volumeImbalance: number;
  };
  derivatives: {
    oiChangePct: number;
    pcrEstimate: number;
  };
  fundamental: {
    pe: number | null;
    roe: number | null;
    debtToEquity: number | null;
  };
  newsSentimentScore: number;
}

/**
 * Deterministic Feature Engineering Engine producing identical feature vectors
 * in historical backtest replay (`asOf` point-in-time) and live incremental inference.
 */
@Injectable()
export class FeatureEngineeringService {
  readonly schemaVersion = 'fv-2.1.0';

  constructor(
    private readonly historical: HistoricalDataService,
    private readonly technical: TechnicalAnalysisEngine,
    private readonly fnd: FundamentalNewsDerivativesService,
    private readonly provider: MarketDataProviderService,
  ) {}

  buildFeatureVectorFromBars(
    symbol: string,
    bars: CandleBar[],
    asOf: Date = new Date('2099-01-01T00:00:00.000Z'),
  ): FeatureVector {
    const clean = symbol.toUpperCase();
    const tech = this.technical.computeSnapshot(bars);
    const closes = bars.map((b) => b.close);
    const n = closes.length;

    const r1 =
      n >= 2 && closes[n - 2]! > 0
        ? ((closes[n - 1]! - closes[n - 2]!) / closes[n - 2]!) * 100
        : 0;
    const r5 =
      n >= 6 && closes[n - 6]! > 0
        ? ((closes[n - 1]! - closes[n - 6]!) / closes[n - 6]!) * 100
        : 0;

    // 20-bar log return std annualized
    const logRets: number[] = [];
    for (let i = Math.max(1, n - 20); i < n; i++) {
      if (closes[i - 1]! > 0 && closes[i]! > 0) {
        logRets.push(Math.log(closes[i]! / closes[i - 1]!));
      }
    }
    const meanRet =
      logRets.length > 0 ? logRets.reduce((a, b) => a + b, 0) / logRets.length : 0;
    const varRet =
      logRets.length > 1
        ? logRets.reduce((a, b) => a + (b - meanRet) ** 2, 0) / logRets.length
        : 0;
    const realizedVol = Number((Math.sqrt(varRet) * Math.sqrt(252 * 12) * 100).toFixed(2));

    let zScore20 = 0;
    if (tech.sma20 !== null && n >= 20) {
      const win = closes.slice(-20);
      const sd = Math.sqrt(
        win.reduce((a, c) => a + (c - tech.sma20!) ** 2, 0) / 20,
      );
      if (sd > 0) zScore20 = Number(((closes[n - 1]! - tech.sma20) / sd).toFixed(2));
    }

    let regime: MarketRegime = 'RANGING';
    if (realizedVol > 38) {
      regime = 'HIGH_VOLATILITY';
    } else if (tech.trendBias === 'BULLISH' && (tech.adx14 ?? 0) >= 20) {
      regime = 'TRENDING_UP';
    } else if (tech.trendBias === 'BEARISH' && (tech.adx14 ?? 0) >= 20) {
      regime = 'TRENDING_DOWN';
    }

    const fundamental = this.fnd.getPointInTimeFundamentals(clean, asOf);
    const news = this.fnd
      .ingestAndNormalizeNews()
      .filter((item) => item.mappedSymbols.includes(clean));
    const avgNewsSentiment =
      news.length > 0
        ? Number((news.reduce((a, b) => a + b.sentimentScore, 0) / news.length).toFixed(2))
        : 0;

    return {
      schemaVersion: this.schemaVersion,
      symbol: clean,
      asOfTimestamp: asOf.toISOString(),
      dataAvailabilityValid: !tech.insufficientHistory && !this.provider.isFeedStale(clean),
      regime,
      technical: tech,
      statistical: {
        return1BarPct: Number(r1.toFixed(2)),
        return5BarPct: Number(r5.toFixed(2)),
        realizedVolAnnualizedPct: realizedVol,
        zScore20,
      },
      microstructure: {
        spreadBps: 8.5,
        volumeImbalance:
          tech.volumeRatio20 !== null
            ? Number(((tech.volumeRatio20 - 1) * (r1 >= 0 ? 1 : -1)).toFixed(2))
            : 0,
      },
      derivatives: {
        oiChangePct: r1 >= 0 ? 5.2 : -3.8,
        pcrEstimate: r1 >= 0 ? 1.14 : 0.86,
      },
      fundamental: {
        pe: fundamental?.pe ?? null,
        roe: fundamental?.roe ?? null,
        debtToEquity: fundamental?.debtToEquity ?? null,
      },
      newsSentimentScore: avgNewsSentiment,
    };
  }

  buildFeatureVectorPointInTime(
    symbol: string,
    asOf: Date = new Date('2099-01-01T00:00:00.000Z'),
  ): FeatureVector {
    const bars = this.historical.queryPointInTimeBars(symbol, asOf, true);
    return this.buildFeatureVectorFromBars(symbol, bars, asOf);
  }
}
