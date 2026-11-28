import { Injectable, NotFoundException } from '@nestjs/common';
import type { MarketExchange } from '@trader-king/contracts';
import {
  GLOBAL_INDICES,
  INDIAN_INDICES,
  INSTRUMENTS_CATALOG,
} from '../../data/market-catalog';

export interface CanonicalInstrument {
  canonicalId: string;
  symbol: string;
  exchangeSymbol: string;
  name: string;
  exchange: MarketExchange;
  assetClass: 'EQUITY' | 'INDEX' | 'FUTURE' | 'OPTION' | 'COMMODITY' | 'CURRENCY';
  segment: 'EQ' | 'F&O' | 'INDEX' | 'COMMODITY' | 'FOREX' | 'CRYPTO';
  sector: string;
  isin?: string;
  lotSize: number;
  tickSize: number;
  priceMultiplier: number;
  currency: 'INR' | 'USD';
  tradingStatus: 'ACTIVE' | 'HALTED' | 'EXPIRED';
  aliases: string[];
  historicalSymbols: Array<{ from: string; to: string; formerSymbol: string }>;
  expiryDate?: string;
  strikePrice?: number;
  optionType?: 'CE' | 'PE';
  universeTags: string[];
}

/**
 * Security Master owning canonical instrument identity across NSE, BSE, MCX,
 * and supported Global exchanges. Explicitly separates exchange namespaces so
 * identically named tickers on different exchanges are never conflated.
 */
@Injectable()
export class SecurityMasterService {
  private readonly registry: CanonicalInstrument[];

  constructor() {
    const equities: CanonicalInstrument[] = INSTRUMENTS_CATALOG.map((inst) => ({
      canonicalId: `TK-${inst.exchange}-${inst.segment}-${inst.symbol}`,
      symbol: inst.symbol,
      exchangeSymbol: inst.exchange === 'NSE' ? `${inst.symbol}.NS` : inst.symbol,
      name: inst.name,
      exchange: inst.exchange,
      assetClass: 'EQUITY',
      segment: inst.segment,
      sector: inst.sector,
      lotSize: inst.oiLots ? (inst.symbol === 'RELIANCE' ? 250 : 500) : 1,
      tickSize: inst.lastPrice > 500 ? 0.05 : 0.01,
      priceMultiplier: 1,
      currency: inst.currency,
      tradingStatus: 'ACTIVE',
      aliases: [inst.symbol, `${inst.exchange}:${inst.symbol}`, `${inst.symbol}.NS`],
      historicalSymbols:
        inst.symbol === 'BHARTIARTL'
          ? [{ from: '2002-02-01', to: '2010-05-01', formerSymbol: 'BHARTITELE' }]
          : [],
      universeTags: [
        inst.exchange,
        ...(inst.exchange === 'NSE' && inst.marketCapCategory === 'Large Cap' ? ['NIFTY50', 'NIFTY100'] : []),
        ...(inst.sector === 'Banking' ? ['BANKNIFTY_CONSTITUENTS'] : []),
        ...(inst.oiLots ? ['NSE_FO'] : []),
      ],
    }));

    const indices: CanonicalInstrument[] = [...INDIAN_INDICES, ...GLOBAL_INDICES].map(
      (idx) => ({
        canonicalId: `TK-${idx.exchange}-INDEX-${idx.symbol}`,
        symbol: idx.symbol,
        exchangeSymbol: idx.symbol,
        name: idx.name,
        exchange: idx.exchange,
        assetClass: 'INDEX',
        segment: 'INDEX',
        sector: 'Index',
        lotSize: idx.symbol === 'NIFTY50' ? 75 : idx.symbol === 'BANKNIFTY' ? 30 : 1,
        tickSize: 0.05,
        priceMultiplier: 1,
        currency: idx.currency,
        tradingStatus: 'ACTIVE',
        aliases: [idx.symbol, idx.name.replace(/\s+/g, '')],
        historicalSymbols: [],
        universeTags: [idx.exchange, 'INDICES'],
      }),
    );

    const derivatives: CanonicalInstrument[] = [
      {
        canonicalId: 'TK-NSE-FUT-NIFTY-20261231',
        symbol: 'NIFTY-DEC-FUT',
        exchangeSymbol: 'NIFTY26DECFUT',
        name: 'NIFTY 50 December Futures',
        exchange: 'NSE',
        assetClass: 'FUTURE',
        segment: 'F&O',
        sector: 'Index',
        lotSize: 75,
        tickSize: 0.05,
        priceMultiplier: 1,
        currency: 'INR',
        tradingStatus: 'ACTIVE',
        aliases: ['NIFTY-DEC-FUT', 'NIFTYFUT'],
        historicalSymbols: [],
        expiryDate: '2026-12-31',
        universeTags: ['NSE', 'NSE_FO'],
      },
      {
        canonicalId: 'TK-NSE-OPT-NIFTY-26200CE',
        symbol: 'NIFTY-26200CE',
        exchangeSymbol: 'NIFTY26D0326200CE',
        name: 'NIFTY 26200 Call Option',
        exchange: 'NSE',
        assetClass: 'OPTION',
        segment: 'F&O',
        sector: 'Index',
        lotSize: 75,
        tickSize: 0.05,
        priceMultiplier: 1,
        currency: 'INR',
        tradingStatus: 'ACTIVE',
        aliases: ['NIFTY-26200CE'],
        historicalSymbols: [],
        expiryDate: '2026-12-03',
        strikePrice: 26200,
        optionType: 'CE',
        universeTags: ['NSE', 'NSE_FO'],
      },
      {
        canonicalId: 'TK-MCX-COM-GOLD',
        symbol: 'GOLDM',
        exchangeSymbol: 'GOLDM26DECFUT',
        name: 'MCX Gold Mini Futures',
        exchange: 'MCX',
        assetClass: 'COMMODITY',
        segment: 'COMMODITY',
        sector: 'Precious Metals',
        lotSize: 100,
        tickSize: 1,
        priceMultiplier: 10,
        currency: 'INR',
        tradingStatus: 'ACTIVE',
        aliases: ['GOLDM', 'MCX:GOLDM'],
        historicalSymbols: [],
        expiryDate: '2026-12-31',
        universeTags: ['MCX'],
      },
    ];

    this.registry = [...equities, ...indices, ...derivatives];
  }

  listAll(filters?: {
    exchange?: string;
    assetClass?: string;
    universe?: string;
    search?: string;
  }): CanonicalInstrument[] {
    return this.registry.filter((inst) => {
      if (filters?.exchange && filters.exchange !== 'ALL' && inst.exchange !== filters.exchange) {
        return false;
      }
      if (
        filters?.assetClass &&
        filters.assetClass !== 'ALL' &&
        inst.assetClass !== filters.assetClass
      ) {
        return false;
      }
      if (
        filters?.universe &&
        filters.universe !== 'ALL' &&
        !inst.universeTags.includes(filters.universe)
      ) {
        return false;
      }
      if (filters?.search) {
        const q = filters.search.trim().toLowerCase();
        const matchesAlias = inst.aliases.some((a) => a.toLowerCase().includes(q));
        if (
          !inst.symbol.toLowerCase().includes(q) &&
          !inst.name.toLowerCase().includes(q) &&
          !inst.canonicalId.toLowerCase().includes(q) &&
          !matchesAlias
        ) {
          return false;
        }
      }
      return true;
    });
  }

  resolve(symbolOrId: string, preferredExchange?: MarketExchange): CanonicalInstrument {
    const clean = symbolOrId.trim().toUpperCase();
    const matches = this.registry.filter(
      (i) =>
        i.canonicalId.toUpperCase() === clean ||
        i.symbol.toUpperCase() === clean ||
        i.exchangeSymbol.toUpperCase() === clean ||
        i.aliases.some((a) => a.toUpperCase() === clean) ||
        i.historicalSymbols.some((h) => h.formerSymbol.toUpperCase() === clean),
    );
    if (matches.length === 0) {
      throw new NotFoundException(`Instrument '${symbolOrId}' not registered in Security Master`);
    }
    if (preferredExchange) {
      const exactEx = matches.find((m) => m.exchange === preferredExchange);
      if (exactEx) return exactEx;
    }
    return matches[0]!;
  }

  roundToTick(symbolOrId: string, rawPrice: number): number {
    const inst = this.resolve(symbolOrId);
    const ticks = Math.round(rawPrice / inst.tickSize);
    return Number((ticks * inst.tickSize).toFixed(2));
  }
}
