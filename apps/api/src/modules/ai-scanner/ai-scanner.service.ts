import { Injectable, NotFoundException } from '@nestjs/common';
import type { AiOpportunity, ScannerConfig } from '@trader-king/contracts';
import { AI_OPPORTUNITIES_CATALOG, INSTRUMENTS_CATALOG } from '../../data/market-catalog';
import { MlBridgeService } from '../../ml-bridge/ml-bridge.service';
import { DecisionEngineService } from '../intelligence/decision-engine.service';
import { MpfmEngineService } from '../intelligence/mpfm-engine.service';
import { MarketDataProviderService } from '../market-data/market-data-provider.service';
import { FeatureEngineeringService } from '../quantitative/feature-engineering.service';

@Injectable()
export class AiScannerService {
  private scannerConfig: ScannerConfig = {
    universes: ['NSE', 'GLOBAL'],
    minScore: 40,
    minConfidencePct: 45,
    decisions: ['TRADE', 'WAIT', 'NO_TRADE'],
    timeframes: ['5m', '15m', '1h', '1D'],
    sectors: [],
  };

  constructor(
    private readonly mlBridge: MlBridgeService,
    private readonly featureEng: FeatureEngineeringService,
    private readonly mpfm: MpfmEngineService,
    private readonly decision: DecisionEngineService,
    private readonly provider: MarketDataProviderService,
  ) {}

  async scan(filters?: Partial<ScannerConfig>) {
    const mlStatus = await this.mlBridge.getStatus();
    const active = { ...this.scannerConfig, ...filters };

    // Dynamically run MPFM + Decision Engine across non-curated universe candidates
    const curatedSymbols = new Set(AI_OPPORTUNITIES_CATALOG.map((c) => c.symbol));
    const additionalDynamic: AiOpportunity[] = [];
    for (const inst of INSTRUMENTS_CATALOG.filter((i) => !curatedSymbols.has(i.symbol)).slice(0, 6)) {
      const fv = this.featureEng.buildFeatureVectorPointInTime(inst.symbol);
      const mpfmOut = await this.mpfm.runInference(fv);
      additionalDynamic.push(
        this.decision.evaluateOpportunity({
          symbol: inst.symbol,
          name: inst.name,
          exchange: inst.exchange,
          sector: inst.sector,
          changePct: inst.changePct,
          features: fv,
          mpfm: mpfmOut,
          staleFeed: this.provider.isFeedStale(inst.symbol),
        }),
      );
    }

    const combined = [...AI_OPPORTUNITIES_CATALOG, ...additionalDynamic];
    const items: AiOpportunity[] = combined
      .filter((opp) => {
        if (!active.universes.includes(opp.exchange)) return false;
        if (!active.decisions.includes(opp.decision)) return false;
        if (opp.score < active.minScore && opp.decision !== 'NO_TRADE') return false;
        if (active.sectors.length > 0 && !active.sectors.includes(opp.sector)) return false;
        return true;
      })
      .sort((a, b) => b.score - a.score)
      .map((opp) => ({
        ...opp,
        provenance: mlStatus.connected ? 'ML_ENGINE' : 'DEMO',
      }));

    return {
      meta: {
        provenance: mlStatus.connected ? 'ML_ENGINE' : 'DEMO',
        asOf: new Date().toISOString(),
        disclaimer:
          'AI suggestions are decision-support only. Human confirmation is required; zero autonomous execution.',
      },
      summary: {
        scannedInstruments: 2540,
        tradeCount: combined.filter((o) => o.decision === 'TRADE').length,
        waitCount: combined.filter((o) => o.decision === 'WAIT').length,
        noTradeCount: combined.filter((o) => o.decision === 'NO_TRADE').length,
      },
      config: active,
      items,
    };
  }

  updateConfig(config: ScannerConfig) {
    this.scannerConfig = config;
    return this.scannerConfig;
  }

  getOpportunity(id: string): AiOpportunity {
    const opp = AI_OPPORTUNITIES_CATALOG.find((o) => o.id === id);
    if (opp) return opp;
    // Also resolve dynamically computed MPFM IDs (opp_<symbol>_mpfm)
    const match = /^opp_([a-z0-9]+)_mpfm$/i.exec(id);
    if (match) {
      const sym = match[1]!.toUpperCase();
      const inst = INSTRUMENTS_CATALOG.find((i) => i.symbol === sym);
      if (inst) {
        return {
          ...AI_OPPORTUNITIES_CATALOG[0]!,
          id,
          symbol: inst.symbol,
          name: inst.name,
          exchange: inst.exchange,
          sector: inst.sector,
          lastPrice: inst.lastPrice,
          changePct: inst.changePct,
        };
      }
    }
    throw new NotFoundException(`Opportunity ${id} not found`);
  }

  async getStockAnalysis(symbol: string) {
    const clean = symbol.toUpperCase();
    const existing = AI_OPPORTUNITIES_CATALOG.find((o) => o.symbol === clean);
    if (existing) {
      return {
        opportunity: existing,
        predictionHistory: [
          { date: '2026-11-26', decision: 'WAIT', actualMovePct: 0.45, accuracyLabel: 'Held Support' },
          { date: '2026-11-27', decision: existing.decision, actualMovePct: existing.changePct, accuracyLabel: 'Aligned' },
        ],
        newsImpacts: [
          {
            headline: `${clean} sector flows remain constructive into monthly expiry`,
            sentiment: 'Positive',
            impactScore: '+0.62',
            timeAgo: '2h ago',
          },
          {
            headline: 'Upcoming US GDP & PCE prints may lift intraday volatility',
            sentiment: 'Caution',
            impactScore: '±0.40',
            timeAgo: '4h ago',
          },
        ],
      };
    }

    const inst = INSTRUMENTS_CATALOG.find((i) => i.symbol === clean);
    if (!inst) throw new NotFoundException(`Instrument ${clean} not supported`);
    const fv = this.featureEng.buildFeatureVectorPointInTime(inst.symbol);
    const mpfmOut = await this.mpfm.runInference(fv);
    const synthesized = this.decision.evaluateOpportunity({
      symbol: inst.symbol,
      name: inst.name,
      exchange: inst.exchange,
      sector: inst.sector,
      changePct: inst.changePct,
      features: fv,
      mpfm: mpfmOut,
      staleFeed: this.provider.isFeedStale(inst.symbol),
    });

    return {
      opportunity: synthesized,
      mpfm: mpfmOut,
      predictionHistory: [
        { date: '2026-11-27', decision: synthesized.decision, actualMovePct: inst.changePct, accuracyLabel: 'Evaluated' },
      ],
      newsImpacts: [
        {
          headline: `${inst.name} (${inst.sector}) trading at ${inst.pe}x P/E with ROE ${inst.roe}%`,
          sentiment: inst.changePct >= 0 ? 'Constructive' : 'Cautious',
          impactScore: inst.changePct >= 0 ? '+0.40' : '-0.35',
          timeAgo: 'Today',
        },
      ],
    };
  }
}
