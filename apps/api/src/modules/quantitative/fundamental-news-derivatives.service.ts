import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { INSTRUMENTS_CATALOG } from '../../data/market-catalog';

export interface QuarterlyFundamentalRecord {
  symbol: string;
  fiscalQuarter: string;
  revenueCr: number;
  netProfitCr: number;
  revenueGrowthYoYPct: number;
  epsTtm: number;
  pe: number;
  roe: number;
  roce: number;
  debtToEquity: number;
  operatingMarginPct: number;
  publishedTimestamp: string;
  availabilityTimestamp: string;
}

export interface NormalizedNewsItem {
  id: string;
  contentHash: string;
  title: string;
  source: string;
  classification: 'VERIFIED_CORPORATE_FILING' | 'EDITORIAL_NEWS' | 'UNVERIFIED_RUMOUR';
  mappedSymbols: string[];
  sentimentScore: number; // [-1, 1]
  confidence: number; // [0, 1]
  publishedAt: string;
  sanitized: boolean;
}

export interface OptionGreeks {
  delta: number;
  gamma: number;
  thetaPerDay: number;
  vega: number;
}

@Injectable()
export class FundamentalNewsDerivativesService {
  private readonly rawNews = [
    {
      title: 'Reliance Industries reports strong refining & retail EBITDA margin expansion',
      source: 'NSE Corporate Filing',
      classification: 'VERIFIED_CORPORATE_FILING' as const,
      sentimentScore: 0.68,
      confidence: 0.88,
      minutesAgo: 25,
    },
    {
      title: 'Indian Banking credit growth sustains 14% YoY; HDFCBANK & ICICIBANK deposit traction steady',
      source: 'Financial Wire',
      classification: 'EDITORIAL_NEWS' as const,
      sentimentScore: 0.52,
      confidence: 0.76,
      minutesAgo: 45,
    },
    {
      title: 'Global base metal prices soften ahead of US GDP and Core PCE prints impacting HINDALCO',
      source: 'Commodities Wire',
      classification: 'EDITORIAL_NEWS' as const,
      sentimentScore: -0.49,
      confidence: 0.74,
      minutesAgo: 70,
    },
  ];

  getPointInTimeFundamentals(
    symbol: string,
    asOf: Date = new Date('2099-01-01T00:00:00.000Z'),
  ): QuarterlyFundamentalRecord | null {
    const clean = symbol.toUpperCase();
    const inst = INSTRUMENTS_CATALOG.find((i) => i.symbol === clean);
    if (!inst) return null;

    const published = new Date('2026-10-29T11:30:00.000Z');
    if (published.getTime() > asOf.getTime()) {
      // Point-in-time enforcement: do not expose future earnings prior to publication
      return null;
    }

    return {
      symbol: clean,
      fiscalQuarter: 'Q2 FY27',
      revenueCr: Math.round(inst.marketCapCr * 0.085),
      netProfitCr: Math.round(inst.marketCapCr * 0.011),
      revenueGrowthYoYPct: Number((10.5 + Math.max(-4, inst.changePct * 1.4)).toFixed(1)),
      epsTtm: inst.epsTtm,
      pe: inst.pe,
      roe: inst.roe,
      roce: inst.roce,
      debtToEquity: inst.sector === 'Banking' ? 0.85 : 0.34,
      operatingMarginPct: inst.sector === 'IT' ? 24.1 : 17.8,
      publishedTimestamp: published.toISOString(),
      availabilityTimestamp: published.toISOString(),
    };
  }

  /**
   * Sanitizes untrusted external news payloads against prompt-injection patterns,
   * deduplicates by SHA-256 content hash, and extracts instrument symbols.
   */
  ingestAndNormalizeNews(externalItems?: Array<{ title: string; source: string }>): NormalizedNewsItem[] {
    const seenHashes = new Set<string>();
    const combined = [
      ...this.rawNews.map((n) => ({
        title: n.title,
        source: n.source,
        classification: n.classification,
        sentimentScore: n.sentimentScore,
        confidence: n.confidence,
        publishedAt: new Date(Date.now() - n.minutesAgo * 60_000).toISOString(),
      })),
      ...(externalItems ?? []).map((n) => ({
        title: n.title,
        source: n.source,
        classification: 'UNVERIFIED_RUMOUR' as const,
        sentimentScore: 0,
        confidence: 0.4,
        publishedAt: new Date().toISOString(),
      })),
    ];

    const out: NormalizedNewsItem[] = [];
    for (const item of combined) {
      const sanitizedTitle = this.stripPromptInjection(item.title);
      const hash = crypto
        .createHash('sha256')
        .update(sanitizedTitle.toLowerCase())
        .digest('hex')
        .slice(0, 16);
      if (seenHashes.has(hash)) continue;
      seenHashes.add(hash);

      const mappedSymbols = INSTRUMENTS_CATALOG.filter(
        (i) =>
          sanitizedTitle.toUpperCase().includes(i.symbol) ||
          sanitizedTitle.toLowerCase().includes(i.name.split(' ')[0]!.toLowerCase()),
      ).map((i) => i.symbol);

      out.push({
        id: `news_${hash}`,
        contentHash: hash,
        title: sanitizedTitle,
        source: item.source,
        classification: item.classification,
        mappedSymbols,
        sentimentScore: item.sentimentScore,
        confidence: item.confidence,
        publishedAt: item.publishedAt,
        sanitized: true,
      });
    }
    return out;
  }

  private stripPromptInjection(raw: string): string {
    return raw
      .replace(/<\s*\/?\s*(system|assistant|user|instruction)[^>]*>/gi, '')
      .replace(/ignore\s+previous\s+instructions/gi, '[filtered]')
      .trim()
      .slice(0, 280);
  }

  /**
   * Computes Black-Scholes European Option Greeks from spot, strike, time-to-expiry (years),
   * risk-free rate, and implied volatility.
   */
  computeBlackScholesGreeks(params: {
    spot: number;
    strike: number;
    yearsToExpiry: number;
    riskFreeRate: number;
    impliedVol: number;
    optionType: 'CE' | 'PE';
  }): OptionGreeks {
    const { spot, strike, yearsToExpiry, riskFreeRate, impliedVol, optionType } = params;
    const t = Math.max(1 / 365, yearsToExpiry);
    const sigma = Math.max(0.05, impliedVol);
    const sqrtT = Math.sqrt(t);
    const d1 =
      (Math.log(spot / strike) + (riskFreeRate + 0.5 * sigma * sigma) * t) /
      (sigma * sqrtT);
    const d2 = d1 - sigma * sqrtT;

    const nd1 = this.normCdf(d1);
    const pdfD1 = Math.exp(-0.5 * d1 * d1) / Math.sqrt(2 * Math.PI);

    const delta = optionType === 'CE' ? nd1 : nd1 - 1;
    const gamma = pdfD1 / (spot * sigma * sqrtT);
    const vega = (spot * pdfD1 * sqrtT) / 100; // per 1% IV move
    const thetaAnnual =
      -(spot * pdfD1 * sigma) / (2 * sqrtT) -
      (optionType === 'CE' ? 1 : -1) *
        riskFreeRate *
        strike *
        Math.exp(-riskFreeRate * t) *
        this.normCdf(optionType === 'CE' ? d2 : -d2);

    return {
      delta: Number(delta.toFixed(4)),
      gamma: Number(gamma.toFixed(6)),
      thetaPerDay: Number((thetaAnnual / 365).toFixed(4)),
      vega: Number(vega.toFixed(4)),
    };
  }

  private normCdf(x: number): number {
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;
    const sign = x < 0 ? -1 : 1;
    const absX = Math.abs(x) / Math.SQRT2;
    const t = 1 / (1 + p * absX);
    const y =
      1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);
    return 0.5 * (1 + sign * y);
  }
}
