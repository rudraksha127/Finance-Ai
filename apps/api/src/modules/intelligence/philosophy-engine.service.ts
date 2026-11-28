import { Injectable } from '@nestjs/common';
import type { FeatureVector } from '../quantitative/feature-engineering.service';

export interface PhilosophyEvaluation {
  philosophyId: string;
  name: string;
  applicable: boolean;
  score: number; // [-1, 1]
  passedRules: string[];
  failedRules: string[];
}

/**
 * Evaluates quantitative rules inspired by documented trading & investing methodologies
 * without fabricating ungrounded celebrity endorsements.
 */
@Injectable()
export class PhilosophyEngineService {
  evaluateAll(fv: FeatureVector): PhilosophyEvaluation[] {
    const t = fv.technical;
    const f = fv.fundamental;

    // 1. Trend & Breakout (Minervini / O'Neil / Seykota)
    const trendPassed: string[] = [];
    const trendFailed: string[] = [];
    const aboveEma20 = t.ema20 !== null && t.lastClose > t.ema20;
    const strongMom = t.rsi14 !== null && t.rsi14 >= 55 && t.rsi14 <= 74;
    const volSurge = (t.volumeRatio20 ?? 0) >= 1.25;

    if (aboveEma20) trendPassed.push('Price holding above 20-EMA');
    else trendFailed.push('Price below 20-EMA');

    if (strongMom) trendPassed.push(`Constructive momentum (RSI ${t.rsi14})`);
    else trendFailed.push(`Momentum outside trend sweet-spot (RSI ${t.rsi14 ?? 'n/a'})`);

    if (volSurge) trendPassed.push(`Volume expansion (${t.volumeRatio20}x avg)`);
    else trendFailed.push('Insufficient volume confirmation');

    const trendScore =
      (trendPassed.length - trendFailed.length) /
      Math.max(1, trendPassed.length + trendFailed.length);

    // 2. Institutional Mean Reversion (VWAP Pullback)
    const mrPassed: string[] = [];
    const mrFailed: string[] = [];
    const nearVwap =
      t.vwap !== null && Math.abs((t.lastClose - t.vwap) / t.vwap) <= 0.012;
    const moderateRsi = t.rsi14 !== null && t.rsi14 >= 40 && t.rsi14 <= 56;
    if (nearVwap) mrPassed.push('Controlled proximity to VWAP');
    else mrFailed.push('Extended away from VWAP');
    if (moderateRsi) mrPassed.push('RSI reset into neutral zone');
    else mrFailed.push('RSI not in pullback reset range');

    const mrScore =
      (mrPassed.length - mrFailed.length) / Math.max(1, mrPassed.length + mrFailed.length);

    // 3. Quality Margin of Safety (Graham / Buffett / Munger)
    const qPassed: string[] = [];
    const qFailed: string[] = [];
    if (f.roe !== null && f.roe >= 15) qPassed.push(`High ROE (${f.roe}%)`);
    else qFailed.push('ROE below 15% quality threshold');
    if (f.pe !== null && f.pe <= 35) qPassed.push(`Reasonable P/E (${f.pe}x)`);
    else qFailed.push(`Elevated valuation (${f.pe ?? 'n/a'}x P/E)`);
    if (f.debtToEquity !== null && f.debtToEquity <= 0.9)
      qPassed.push(`Controlled leverage (D/E ${f.debtToEquity})`);
    else qFailed.push('Higher debt ratio');

    const qScore =
      (qPassed.length - qFailed.length) / Math.max(1, qPassed.length + qFailed.length);

    return [
      {
        philosophyId: 'phil_trend',
        name: 'Systematic Trend & Breakout',
        applicable: fv.regime !== 'RANGING',
        score: Number(trendScore.toFixed(2)),
        passedRules: trendPassed,
        failedRules: trendFailed,
      },
      {
        philosophyId: 'phil_mean_rev',
        name: 'Institutional VWAP Pullback',
        applicable: fv.regime === 'RANGING' || fv.regime === 'TRENDING_UP',
        score: Number(mrScore.toFixed(2)),
        passedRules: mrPassed,
        failedRules: mrFailed,
      },
      {
        philosophyId: 'phil_quality',
        name: 'Quality Margin of Safety',
        applicable: f.roe !== null,
        score: Number(qScore.toFixed(2)),
        passedRules: qPassed,
        failedRules: qFailed,
      },
    ];
  }
}
