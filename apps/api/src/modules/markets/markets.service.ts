import { Injectable, NotFoundException } from '@nestjs/common';
import type { CandleBar, MarketOverviewPayload } from '@trader-king/contracts';
import {
  ECONOMIC_EVENTS_CATALOG,
  GLOBAL_INDICES,
  INDIAN_INDICES,
  INSTRUMENTS_CATALOG,
  SECTORS_CATALOG,
} from '../../data/market-catalog';
import { MlBridgeService } from '../../ml-bridge/ml-bridge.service';
import { HistoricalDataService } from '../historical-data/historical-data.service';
import { MarketCalendarService } from '../market-calendar/market-calendar.service';
import { FundamentalNewsDerivativesService } from '../quantitative/fundamental-news-derivatives.service';
import { TechnicalAnalysisEngine } from '../quantitative/technical-analysis.engine';

@Injectable()
export class MarketsService {
  constructor(
    private readonly mlBridge: MlBridgeService,
    private readonly calendar: MarketCalendarService,
    private readonly historical: HistoricalDataService,
    private readonly technical: TechnicalAnalysisEngine,
    private readonly fnd: FundamentalNewsDerivativesService,
  ) {}

  async getOverview(): Promise<MarketOverviewPayload> {
    const mlStatus = await this.mlBridge.getStatus();
    const nseStatus = this.calendar.getExchangeStatus('NSE');
    const sorted = [...INSTRUMENTS_CATALOG].sort((a, b) => b.changePct - a.changePct);
    const marketStatus: MarketOverviewPayload['marketStatus'] =
      nseStatus.phase === 'OPEN'
        ? 'OPEN'
        : nseStatus.phase === 'PRE_OPEN'
          ? 'PRE_OPEN'
          : 'CLOSED';

    const normalizedNews = this.fnd.ingestAndNormalizeNews().map((n) => ({
      id: n.id,
      title: n.title,
      source: n.source,
      timeAgo: 'Recent',
      impact: n.sentimentScore >= 0.2 ? 'Positive' : n.sentimentScore <= -0.2 ? 'Caution' : 'Mixed',
    }));

    return {
      meta: {
        provenance: mlStatus.connected ? 'ML_ENGINE' : 'DEMO',
        asOf: new Date().toISOString(),
        disclaimer: mlStatus.connected
          ? 'Connected to Finance-Ai research engine; quotes use delayed/demo feeds.'
          : 'Simulated/delayed reference dataset shown because licensed real-time feed is offline.',
      },
      marketStatus,
      indianIndices: INDIAN_INDICES,
      globalIndices: GLOBAL_INDICES,
      sectors: SECTORS_CATALOG,
      topGainers: sorted.slice(0, 5),
      topLosers: [...sorted].reverse().slice(0, 5),
      commodities: [
        { name: 'Gold (USD/oz)', price: 2658.4, changePct: 0.48, unit: 'oz' },
        { name: 'Silver (USD/oz)', price: 30.92, changePct: 0.62, unit: 'oz' },
        { name: 'Crude Oil (USD/bbl)', price: 72.36, changePct: -0.41, unit: 'bbl' },
        { name: 'Natural Gas', price: 2.98, changePct: 0.31, unit: 'MMBtu' },
      ],
      forex: [
        { pair: 'USD/INR', rate: 83.28, changePct: -0.09 },
        { pair: 'EUR/INR', rate: 90.74, changePct: 0.18 },
        { pair: 'GBP/INR', rate: 106.21, changePct: 0.26 },
        { pair: 'JPY/INR', rate: 0.54, changePct: 0.11 },
      ],
      crypto: [
        { symbol: 'BTC/USDT', priceUsd: 96842.5, changePct: 1.92 },
        { symbol: 'ETH/USDT', priceUsd: 3243.7, changePct: 1.36 },
        { symbol: 'SOL/USDT', priceUsd: 185.2, changePct: 2.41 },
        { symbol: 'BNB/USDT', priceUsd: 631.4, changePct: 0.74 },
      ],
      news: normalizedNews,
      upcomingEvents: ECONOMIC_EVENTS_CATALOG,
    };
  }

  getBreadth() {
    return {
      exchange: 'NSE',
      advances: 1472,
      declines: 931,
      unchanged: 94,
      total: 2497,
      advancePct: 58.9,
      declinePct: 37.3,
      ratios: {
        adRatio: 1.58,
        upDownVolumeRatio: 1.72,
        newHighsNewLows: 3.21,
        above200DmaPct: 62.4,
        above100DmaPct: 65.1,
        above50DmaPct: 68.7,
        highs52w: 112,
        lows52w: 35,
      },
      byIndex: [
        { index: 'NIFTY 50', advances: 34, declines: 16, unchanged: 0, adRatio: 2.13 },
        { index: 'NIFTY 100', advances: 61, declines: 34, unchanged: 5, adRatio: 1.79 },
        { index: 'NIFTY 500', advances: 220, declines: 162, unchanged: 18, adRatio: 1.36 },
        { index: 'NIFTY MIDCAP 100', advances: 67, declines: 31, unchanged: 2, adRatio: 2.16 },
        { index: 'NIFTY SMALLCAP 100', advances: 156, declines: 110, unchanged: 6, adRatio: 1.42 },
      ],
      trendSeries: Array.from({ length: 14 }, (_, idx) => ({
        time: `${9 + Math.floor((idx * 30 + 15) / 60)}:${String((idx * 30 + 15) % 60).padStart(2, '0')}`,
        advances: Math.round(1020 + Math.sin(idx * 0.4) * 180 + idx * 28),
        declines: Math.round(980 - Math.sin(idx * 0.35) * 90 - idx * 4),
      })),
    };
  }

  getMovers(query: { exchange?: string; segment?: string }) {
    const items = INSTRUMENTS_CATALOG.filter((item) => {
      if (query.exchange && query.exchange !== 'ALL' && item.exchange !== query.exchange) {
        return false;
      }
      if (query.segment && query.segment !== 'ALL' && item.segment !== query.segment) {
        return false;
      }
      return true;
    });
    const byGain = [...items].sort((a, b) => b.changePct - a.changePct);
    const byLoss = [...items].sort((a, b) => a.changePct - b.changePct);
    const byVol = [...items].sort((a, b) => b.volume - a.volume);
    const bySpike = [...items].sort((a, b) => b.volume / b.avgVolume - a.volume / a.avgVolume);
    const byOi = items
      .filter((i) => typeof i.oiLots === 'number')
      .sort((a, b) => (b.oiChangePct ?? 0) - (a.oiChangePct ?? 0));

    return {
      summary: {
        gainersCount: 156,
        losersCount: 118,
        mostActiveSymbol: byVol[0]?.symbol ?? 'RELIANCE',
        mostActiveVolumeCr: ((byVol[0]?.volume ?? 74200000) / 1e7).toFixed(2),
        volumeSpikesCount: 34,
        topOiChangeCount: 90,
      },
      gainers: byGain.slice(0, 6),
      losers: byLoss.slice(0, 6),
      mostActive: byVol.slice(0, 6),
      volumeSpikes: bySpike.slice(0, 6).map((s) => ({
        ...s,
        spikeMultiplier: Number((s.volume / s.avgVolume).toFixed(1)),
      })),
      topOpenInterest: byOi,
    };
  }

  screenInstruments(filters: {
    search?: string;
    exchange?: string;
    sector?: string;
    marketCap?: string;
    minRsi?: number;
    maxRsi?: number;
    maxPe?: number;
    minRoe?: number;
    minChangePct?: number;
  }) {
    return INSTRUMENTS_CATALOG.filter((item) => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (!item.symbol.toLowerCase().includes(q) && !item.name.toLowerCase().includes(q)) {
          return false;
        }
      }
      if (filters.exchange && filters.exchange !== 'ALL' && item.exchange !== filters.exchange) {
        return false;
      }
      if (filters.sector && filters.sector !== 'ALL' && item.sector !== filters.sector) {
        return false;
      }
      if (
        filters.marketCap &&
        filters.marketCap !== 'ALL' &&
        item.marketCapCategory !== filters.marketCap
      ) {
        return false;
      }
      if (filters.minRsi !== undefined && item.rsi14 < filters.minRsi) return false;
      if (filters.maxRsi !== undefined && item.rsi14 > filters.maxRsi) return false;
      if (filters.maxPe !== undefined && item.pe > filters.maxPe) return false;
      if (filters.minRoe !== undefined && item.roe < filters.minRoe) return false;
      if (filters.minChangePct !== undefined && item.changePct < filters.minChangePct) return false;
      return true;
    });
  }

  async getInstrumentDetail(symbol: string) {
    const clean = symbol.toUpperCase();
    const instrument = INSTRUMENTS_CATALOG.find((i) => i.symbol === clean);
    if (!instrument) {
      throw new NotFoundException(`Unsupported or unknown instrument: ${clean}`);
    }
    const candles = await this.getCandles(clean);
    const snap = this.technical.computeSnapshot(candles.bars);
    const fundamentals = this.fnd.getPointInTimeFundamentals(clean);

    return {
      instrument,
      candles: candles.bars,
      provenance: candles.provenance,
      fundamentals,
      technicals: {
        rsi14: snap.rsi14 ?? instrument.rsi14,
        macd: snap.macd ?? 0,
        macdSignal: snap.macdSignal ?? 0,
        ema20: snap.ema20 ?? instrument.lastPrice,
        sma50: snap.sma50 ?? Number((instrument.lastPrice * 0.97).toFixed(2)),
        sma200: snap.sma200 ?? Number((instrument.lastPrice * 0.92).toFixed(2)),
        atr14: snap.atr14 ?? Number((instrument.lastPrice * 0.015).toFixed(2)),
        vwap: snap.vwap,
        adx14: snap.adx14,
        bollingerUpper: snap.bollingerUpper,
        bollingerLower: snap.bollingerLower,
        pivot: snap.pivot,
        support1: snap.support1,
        resistance1: snap.resistance1,
        engineVersion: snap.engineVersion,
      },
    };
  }

  async getCandles(symbol: string): Promise<{ provenance: 'ML_ENGINE' | 'HISTORICAL_CACHE' | 'DEMO'; bars: CandleBar[] }> {
    const clean = symbol.toUpperCase();
    const fromMl = await this.mlBridge.fetchCandles(clean);
    if (fromMl) {
      return fromMl;
    }
    const pitBars = this.historical.queryPointInTimeBars(clean);
    return { provenance: 'DEMO' as const, bars: pitBars.slice(-48) };
  }

  getMarketDepth(symbol: string) {
    const inst =
      INSTRUMENTS_CATALOG.find((i) => i.symbol === symbol.toUpperCase()) ?? INSTRUMENTS_CATALOG[0]!;
    const p = inst.lastPrice;
    const tick = p > 1000 ? 0.5 : 0.1;
    const bids = Array.from({ length: 10 }, (_, idx) => ({
      level: idx + 1,
      price: Number((p - (idx + 1) * tick).toFixed(2)),
      quantity: Math.round(450 + idx * 185 + (idx % 3) * 120),
      orders: 4 + idx * 2,
    }));
    const asks = Array.from({ length: 10 }, (_, idx) => ({
      level: idx + 1,
      price: Number((p + (idx + 1) * tick).toFixed(2)),
      quantity: Math.round(410 + idx * 170 + (idx % 2) * 140),
      orders: 3 + idx * 2,
    }));
    const totalBidQty = bids.reduce((acc, b) => acc + b.quantity, 0);
    const totalAskQty = asks.reduce((acc, a) => acc + a.quantity, 0);
    const bestBid = bids[0]!.price;
    const bestAsk = asks[0]!.price;
    return {
      symbol: inst.symbol,
      ltp: p,
      spreadBps: Number((((bestAsk - bestBid) / p) * 10000).toFixed(2)),
      orderBookImbalance: Number(
        ((totalBidQty - totalAskQty) / Math.max(1, totalBidQty + totalAskQty)).toFixed(3),
      ),
      queueIdentityNotice:
        'Simulated L2 snapshot only; exchange order-by-order queue identities are not provided.',
      totalBidQty,
      totalAskQty,
      bids,
      asks,
    };
  }

  getOptionsChain(symbol: string) {
    const clean = symbol.toUpperCase();
    const spot = clean === 'BANKNIFTY' ? 59482.3 : clean === 'NIFTY' || clean === 'NIFTY50' ? 26195.8 : 2512.4;
    const step = spot > 40000 ? 200 : spot > 10000 ? 100 : 20;
    const atm = Math.round(spot / step) * step;
    const strikes = Array.from({ length: 11 }, (_, idx) => {
      const strike = atm + (idx - 5) * step;
      const dist = Math.abs(strike - spot);
      const callIv = Number((12.8 + idx * 0.35).toFixed(2));
      const putIv = Number((13.4 + (10 - idx) * 0.32).toFixed(2));
      const callGreeks = this.fnd.computeBlackScholesGreeks({
        spot,
        strike,
        yearsToExpiry: 7 / 365,
        riskFreeRate: 0.068,
        impliedVol: callIv / 100,
        optionType: 'CE',
      });
      const putGreeks = this.fnd.computeBlackScholesGreeks({
        spot,
        strike,
        yearsToExpiry: 7 / 365,
        riskFreeRate: 0.068,
        impliedVol: putIv / 100,
        optionType: 'PE',
      });
      return {
        strike,
        isAtm: strike === atm,
        callOi: Math.round(1800000 - dist * 140 + idx * 15000),
        callChgOi: Math.round((strike >= atm ? 1 : -0.4) * 95000),
        callIv,
        callLtp: Number(Math.max(4.5, spot - strike + 115 - dist * 0.12).toFixed(2)),
        callGreeks,
        putLtp: Number(Math.max(4.5, strike - spot + 110 - dist * 0.11).toFixed(2)),
        putIv,
        putGreeks,
        putChgOi: Math.round((strike <= atm ? 1 : -0.3) * 112000),
        putOi: Math.round(1950000 - dist * 135 + (10 - idx) * 14000),
      };
    });
    return {
      symbol: clean,
      spotPrice: spot,
      atmStrike: atm,
      expiry: this.calendar.getExchangeStatus('NSE').nextExpiryDate,
      pcr: 1.14,
      maxPain: atm,
      strikes,
    };
  }

  getFuturesContracts() {
    return [
      {
        symbol: 'NIFTY-DEC-FUT',
        underlying: 'NIFTY 50',
        expiry: '2026-12-31',
        lotSize: 75,
        ltp: 26284.5,
        spot: 26195.8,
        basis: 88.7,
        oi: 15824300,
        oiChangePct: 5.87,
        rolloverPct: 68.4,
      },
      {
        symbol: 'BANKNIFTY-DEC-FUT',
        underlying: 'BANKNIFTY',
        expiry: '2026-12-31',
        lotSize: 30,
        ltp: 59640.0,
        spot: 59482.3,
        basis: 157.7,
        oi: 4361775,
        oiChangePct: 5.69,
        rolloverPct: 71.2,
      },
      {
        symbol: 'RELIANCE-DEC-FUT',
        underlying: 'RELIANCE',
        expiry: '2026-12-31',
        lotSize: 250,
        ltp: 2524.1,
        spot: 2512.4,
        basis: 11.7,
        oi: 1248200,
        oiChangePct: 10.29,
        rolloverPct: 64.9,
      },
    ];
  }
}
