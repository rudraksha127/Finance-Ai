import { Injectable } from '@nestjs/common';
import type {
  AiOpportunity,
  DecisionState,
  MarketExchange,
  SetupDirection,
} from '@trader-king/contracts';
import type { FeatureVector } from '../quantitative/feature-engineering.service';
import type { MpfmInferenceResult } from './mpfm-engine.service';

export interface DecisionEvaluationInput {
  symbol: string;
  name: string;
  exchange: MarketExchange;
  sector: string;
  changePct: number;
  features: FeatureVector;
  mpfm: MpfmInferenceResult;
  staleFeed: boolean;
  openPositionsCount?: number;
  maxOpenPositions?: number;
}

/**
 * Generates final TRADE / WAIT / NO_TRADE recommendations.
 * Never promotes setups when feeds are stale, model signals conflict strongly,
 * volatility is unchecked, or Risk/Reward is below minimum threshold.
 */
@Injectable()
export class DecisionEngineService {
  evaluateOpportunity(input: DecisionEvaluationInput): AiOpportunity {
    const { features, mpfm } = input;
    const t = features.technical;
    const ltp = t.lastClose;
    const atr = t.atr14 && t.atr14 > 0 ? t.atr14 : Number((ltp * 0.015).toFixed(2));

    const direction: SetupDirection =
      mpfm.aggregateRawScore >= 0.12
        ? 'BULLISH'
        : mpfm.aggregateRawScore <= -0.12
          ? 'BEARISH'
          : 'NEUTRAL';

    const stopDist = Number((atr * 0.9).toFixed(2));
    const targetDist = Number((atr * 1.9).toFixed(2));
    const entryLow = Number((ltp - stopDist * 0.2).toFixed(2));
    const entryHigh = Number((ltp + stopDist * 0.15).toFixed(2));

    const stopLoss =
      direction === 'BEARISH'
        ? Number((ltp + stopDist).toFixed(2))
        : Number((ltp - stopDist).toFixed(2));
    const targetPrice =
      direction === 'BEARISH'
        ? Number((ltp - targetDist).toFixed(2))
        : Number((ltp + targetDist).toFixed(2));
    const rr = Number((targetDist / Math.max(0.01, stopDist)).toFixed(2));

    const supporting: string[] = [];
    const conflicting: string[] = [];
    const warnings: string[] = [];

    for (const sp of mpfm.specialistOutputs) {
      if (sp.status === 'UNAVAILABLE') {
        conflicting.push(sp.rationale);
        continue;
      }
      if ((direction === 'BULLISH' && sp.rawScore >= 0.2) || (direction === 'BEARISH' && sp.rawScore <= -0.2)) {
        supporting.push(`${sp.domain}: ${sp.rationale} (score ${sp.rawScore})`);
      } else if (
        (direction === 'BULLISH' && sp.rawScore <= -0.15) ||
        (direction === 'BEARISH' && sp.rawScore >= 0.15)
      ) {
        conflicting.push(`${sp.domain}: ${sp.rationale} (opposing score ${sp.rawScore})`);
      }
    }

    let decision: DecisionState = 'WAIT';
    if (
      input.staleFeed ||
      !features.dataAvailabilityValid ||
      direction === 'NEUTRAL' ||
      mpfm.conflictIndex > 0.62 ||
      rr < 1.5
    ) {
      decision = mpfm.conflictIndex > 0.62 || input.staleFeed ? 'NO_TRADE' : 'WAIT';
    } else if (
      Math.abs(mpfm.aggregateRawScore) >= 0.24 &&
      mpfm.conflictIndex <= 0.48 &&
      supporting.length >= 2
    ) {
      decision = 'TRADE';
    } else {
      decision = 'WAIT';
    }

    if (input.staleFeed) {
      warnings.push('Market feed stale or incomplete — recommendation blocked from TRADE.');
    }
    if (
      input.openPositionsCount !== undefined &&
      input.maxOpenPositions !== undefined &&
      input.openPositionsCount >= input.maxOpenPositions
    ) {
      warnings.push('Max open position limit reached; new entries require manual review.');
      if (decision === 'TRADE') decision = 'WAIT';
    }
    warnings.push(
      `Invalidation: ${direction === 'BEARISH' ? 'Close above' : 'Close below'} ₹${stopLoss} invalidates thesis.`,
    );

    const summary =
      decision === 'TRADE'
        ? `${input.symbol} qualifies as a ${direction} setup (${mpfm.regime}). Calibrated probability ${(mpfm.calibratedBullishProbability * 100).toFixed(0)}%, R:R 1:${rr}. Confirm manually on broker chart.`
        : decision === 'WAIT'
          ? `${input.symbol} shows partial alignment (${mpfm.regime}) with conflict index ${mpfm.conflictIndex}. Wait for clean confirmation inside entry zone before risking capital.`
          : `${input.symbol} flagged NO TRADE due to signal conflict (${mpfm.conflictIndex}) or insufficient data validation. Capital preservation prioritized.`;

    return {
      id: `opp_${input.symbol.toLowerCase()}_mpfm`,
      symbol: input.symbol,
      name: input.name,
      exchange: input.exchange,
      sector: input.sector,
      lastPrice: ltp,
      changePct: input.changePct,
      decision,
      direction,
      score: mpfm.compositeScore0to100,
      confidencePct: Math.round(mpfm.calibratedBullishProbability * 100),
      timeframe: '15m',
      setupTitle: `${mpfm.regime.replace(/_/g, ' ')} MPFM Evaluation`,
      plainEnglishSummary: summary,
      entryZone: [entryLow, entryHigh],
      targetPrice,
      stopLoss,
      riskRewardRatio: rr,
      supportingEvidence:
        supporting.length > 0 ? supporting : ['Neutral technical baseline monitored.'],
      conflictingEvidence:
        conflicting.length > 0 ? conflicting : ['No major specialist conflicts detected.'],
      riskWarnings: warnings,
      marketContext: `Regime: ${mpfm.regime} | Conflict Index: ${mpfm.conflictIndex}`,
      horizons: mpfm.horizonForecasts.map((h) => ({
        horizon: h.horizon,
        bias: h.bias,
        expectedMovePct: h.expectedMovePct,
        probabilityPct: h.probabilityPct,
        targetZone: h.targetZone,
        invalidationZone: h.invalidationZone,
        summary: h.summary,
      })),
      generatedAt: mpfm.evaluatedAt,
      expiresAt: new Date(Date.now() + 90 * 60_000).toISOString(),
      provenance: mpfm.unavailableDependencies.length === 0 ? 'ML_ENGINE' : 'DEMO',
    };
  }
}
