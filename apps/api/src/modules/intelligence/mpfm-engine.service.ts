import { Injectable } from '@nestjs/common';
import type { ForecastHorizon, HorizonScenario } from '@trader-king/contracts';
import { MlBridgeService } from '../../ml-bridge/ml-bridge.service';
import type {
  FeatureVector,
  MarketRegime,
} from '../quantitative/feature-engineering.service';
import { ModelRegistryService } from './model-registry.service';
import { PhilosophyEngineService } from './philosophy-engine.service';

export interface SpecialistModelOutput {
  modelId: string;
  domain: string;
  version: string;
  status: 'OK' | 'UNAVAILABLE';
  rawScore: number; // [-1, 1]
  calibratedProbability: number; // [0, 1]
  confidenceLabel: 'HIGH' | 'MEDIUM' | 'LOW' | 'UNAVAILABLE';
  regimeWeight: number;
  rationale: string;
}

export interface MpfmInferenceResult {
  symbol: string;
  regime: MarketRegime;
  evaluatedAt: string;
  aggregateRawScore: number; // [-1, 1]
  calibratedBullishProbability: number; // [0, 1]
  compositeScore0to100: number;
  conflictIndex: number; // [0, 1] — higher = specialist models disagree
  specialistOutputs: SpecialistModelOutput[];
  horizonForecasts: Array<
    HorizonScenario & {
      rawScore: number;
      calibratedProbability: number;
      confidenceLabel: 'HIGH' | 'MEDIUM' | 'LOW';
      modelVersion: string;
      expiresAt: string;
    }
  >;
  unavailableDependencies: string[];
}

const REGIME_WEIGHTS: Record<MarketRegime, Record<string, number>> = {
  TRENDING_UP: {
    TECHNICAL: 0.22,
    MOMENTUM_TREND: 0.26,
    MICROSTRUCTURE: 0.14,
    DERIVATIVES: 0.12,
    FUNDAMENTAL: 0.1,
    NEWS_EVENT: 0.08,
    PHILOSOPHY: 0.08,
  },
  TRENDING_DOWN: {
    TECHNICAL: 0.22,
    MOMENTUM_TREND: 0.26,
    MICROSTRUCTURE: 0.14,
    DERIVATIVES: 0.12,
    FUNDAMENTAL: 0.08,
    NEWS_EVENT: 0.1,
    PHILOSOPHY: 0.08,
  },
  RANGING: {
    TECHNICAL: 0.2,
    MOMENTUM_TREND: 0.12,
    MICROSTRUCTURE: 0.24,
    DERIVATIVES: 0.14,
    FUNDAMENTAL: 0.12,
    NEWS_EVENT: 0.08,
    PHILOSOPHY: 0.1,
  },
  HIGH_VOLATILITY: {
    TECHNICAL: 0.18,
    MOMENTUM_TREND: 0.12,
    MICROSTRUCTURE: 0.18,
    DERIVATIVES: 0.18,
    FUNDAMENTAL: 0.08,
    NEWS_EVENT: 0.18,
    PHILOSOPHY: 0.08,
  },
};

@Injectable()
export class MpfmEngineService {
  constructor(
    private readonly registry: ModelRegistryService,
    private readonly philosophy: PhilosophyEngineService,
    private readonly mlBridge: MlBridgeService,
  ) {}

  /**
   * Calibrates a bounded raw score [-1, 1] into a directional probability via
   * temperature-scaled logistic mapping (never equates raw score to confidence %).
   */
  calibrateProbability(rawScore: number, temperature = 1.35): number {
    const prob = 1 / (1 + Math.exp((-rawScore * 2.2) / temperature));
    return Number(Math.min(0.88, Math.max(0.12, prob)).toFixed(3));
  }

  async runInference(fv: FeatureVector): Promise<MpfmInferenceResult> {
    const weights = REGIME_WEIGHTS[fv.regime];
    const t = fv.technical;
    const philosophies = this.philosophy.evaluateAll(fv);
    const mlStatus = await this.mlBridge.getStatus();

    const techRaw = Math.max(
      -1,
      Math.min(
        1,
        (t.trendBias === 'BULLISH' ? 0.45 : t.trendBias === 'BEARISH' ? -0.45 : 0) +
          ((t.macdHistogram ?? 0) > 0 ? 0.25 : -0.25) +
          (t.rsi14 !== null && t.rsi14 > 55 && t.rsi14 < 72 ? 0.25 : t.rsi14 !== null && t.rsi14 < 40 ? -0.35 : 0),
      ),
    );

    const momRaw = Math.max(
      -1,
      Math.min(
        1,
        fv.statistical.return5BarPct * 0.18 +
          (t.breakoutUp ? 0.35 : t.breakdownDown ? -0.35 : 0),
      ),
    );

    const microRaw = Math.max(
      -1,
      Math.min(1, fv.microstructure.volumeImbalance * 0.45),
    );

    const derivRaw = Math.max(
      -1,
      Math.min(1, (fv.derivatives.oiChangePct > 0 ? 0.4 : -0.35) + (fv.derivatives.pcrEstimate - 1) * 1.2),
    );

    const fundRaw =
      fv.fundamental.roe !== null
        ? Math.max(-1, Math.min(1, (fv.fundamental.roe - 12) / 25))
        : 0;

    const newsRaw = Math.max(-1, Math.min(1, fv.newsSentimentScore));

    const philAvg =
      philosophies.reduce((acc, p) => acc + p.score, 0) /
      Math.max(1, philosophies.length);

    const specialists: SpecialistModelOutput[] = [
      this.buildSpec('mod_tech_v2', 'TECHNICAL', '2.0.0', techRaw, weights.TECHNICAL!, `Bias=${t.trendBias}, RSI=${t.rsi14 ?? 'n/a'}`),
      this.buildSpec('mod_mom_v1', 'MOMENTUM_TREND', '1.4.0', momRaw, weights.MOMENTUM_TREND!, `5-bar ret=${fv.statistical.return5BarPct}%`),
      this.buildSpec('mod_micro_v1', 'MICROSTRUCTURE', '1.1.0', microRaw, weights.MICROSTRUCTURE!, `Vol imbalance=${fv.microstructure.volumeImbalance}`),
      this.buildSpec('mod_deriv_v1', 'DERIVATIVES', '1.0.0', derivRaw, weights.DERIVATIVES!, `PCR=${fv.derivatives.pcrEstimate}`),
      this.buildSpec('mod_fund_v1', 'FUNDAMENTAL', '1.2.0', fundRaw, weights.FUNDAMENTAL!, `ROE=${fv.fundamental.roe ?? 'n/a'}%`),
      this.buildSpec('mod_news_v1', 'NEWS_EVENT', '1.0.0', newsRaw, weights.NEWS_EVENT!, `News score=${fv.newsSentimentScore}`),
      this.buildSpec('mod_phil_v1', 'PHILOSOPHY', '1.1.0', philAvg, weights.PHILOSOPHY!, `Multi-philosophy rule score=${philAvg.toFixed(2)}`),
    ];

    const unavailableDependencies: string[] = [];
    if (!mlStatus.connected) {
      unavailableDependencies.push('mod_finance_ai_ml (FastAPI inference server offline)');
      specialists.push({
        modelId: 'mod_finance_ai_ml',
        domain: 'QUANT_FORECAST',
        version: 'external-v1',
        status: 'UNAVAILABLE',
        rawScore: 0,
        calibratedProbability: 0.5,
        confidenceLabel: 'UNAVAILABLE',
        regimeWeight: 0,
        rationale: 'Finance-Ai FastAPI service unreachable; external ML score not fabricated.',
      });
    }

    const active = specialists.filter((s) => s.status === 'OK');
    const totalWeight = active.reduce((a, b) => a + b.regimeWeight, 0) || 1;
    const aggregateRawScore = Number(
      (
        active.reduce((acc, s) => acc + s.rawScore * s.regimeWeight, 0) /
        totalWeight
      ).toFixed(3),
    );

    const variance =
      active.reduce((acc, s) => acc + (s.rawScore - aggregateRawScore) ** 2, 0) /
      Math.max(1, active.length);
    const conflictIndex = Number(Math.min(1, Math.sqrt(variance) * 1.3).toFixed(2));
    const calibratedProb = this.calibrateProbability(aggregateRawScore);
    const compositeScore0to100 = Math.round(
      Math.min(95, Math.max(15, 50 + aggregateRawScore * 38 - conflictIndex * 12)),
    );

    const atrPct =
      t.atr14 && t.lastClose > 0 ? (t.atr14 / t.lastClose) * 100 : 1.1;
    const horizons: ForecastHorizon[] = ['5m', '10m', '15m', '30m'];
    const horizonMult: Record<ForecastHorizon, number> = {
      '5m': 0.25,
      '10m': 0.42,
      '15m': 0.65,
      '30m': 1.0,
    };

    const horizonForecasts = horizons.map((h) => {
      const m = horizonMult[h];
      const expectedMovePct = Number((aggregateRawScore * atrPct * m).toFixed(2));
      const bias: 'BULLISH' | 'BEARISH' | 'NEUTRAL' =
        expectedMovePct > 0.15 ? 'BULLISH' : expectedMovePct < -0.15 ? 'BEARISH' : 'NEUTRAL';
      const rawH = Number((aggregateRawScore * (1 - m * 0.15)).toFixed(3));
      const calProb = this.calibrateProbability(Math.abs(rawH));
      const confPct = Math.round(calProb * 100);
      const tLow = Number((t.lastClose * (1 + expectedMovePct / 100 * 0.7)).toFixed(2));
      const tHigh = Number((t.lastClose * (1 + expectedMovePct / 100 * 1.2)).toFixed(2));
      const inv = Number(
        (t.lastClose * (1 - (expectedMovePct >= 0 ? 1 : -1) * atrPct * m * 0.008)).toFixed(2),
      );
      return {
        horizon: h,
        bias,
        expectedMovePct,
        probabilityPct: confPct,
        targetZone: `₹${Math.min(tLow, tHigh)} – ₹${Math.max(tLow, tHigh)}`,
        invalidationZone: `${expectedMovePct >= 0 ? 'Below' : 'Above'} ₹${inv}`,
        summary: `Regime=${fv.regime}, conflict=${conflictIndex}`,
        rawScore: rawH,
        calibratedProbability: calProb,
        confidenceLabel: (confPct >= 66 ? 'HIGH' : confPct >= 55 ? 'MEDIUM' : 'LOW') as
          | 'HIGH'
          | 'MEDIUM'
          | 'LOW',
        modelVersion: `mpfm-composite-${this.registry.getModel('mod_tech_v2').version}`,
        expiresAt: new Date(Date.now() + Number(h.replace('m', '')) * 60_000).toISOString(),
      };
    });

    return {
      symbol: fv.symbol,
      regime: fv.regime,
      evaluatedAt: new Date().toISOString(),
      aggregateRawScore,
      calibratedBullishProbability: calibratedProb,
      compositeScore0to100,
      conflictIndex,
      specialistOutputs: specialists,
      horizonForecasts,
      unavailableDependencies,
    };
  }

  private buildSpec(
    modelId: string,
    domain: string,
    version: string,
    rawScore: number,
    regimeWeight: number,
    rationale: string,
  ): SpecialistModelOutput {
    const cleanRaw = Number(Math.max(-1, Math.min(1, rawScore)).toFixed(3));
    const cal = this.calibrateProbability(Math.abs(cleanRaw));
    return {
      modelId,
      domain,
      version,
      status: 'OK',
      rawScore: cleanRaw,
      calibratedProbability: cal,
      confidenceLabel: cal >= 0.66 ? 'HIGH' : cal >= 0.56 ? 'MEDIUM' : 'LOW',
      regimeWeight,
      rationale,
    };
  }
}
