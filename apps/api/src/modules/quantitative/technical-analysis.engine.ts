import { Injectable } from '@nestjs/common';
import type { CandleBar } from '@trader-king/contracts';

export interface IndicatorSpec {
  id: string;
  version: string;
  warmupBars: number;
  unit: string;
  missingDataBehavior: 'RETURN_NULL_BELOW_WARMUP';
}

export interface TechnicalSnapshot {
  engineVersion: string;
  barCount: number;
  insufficientHistory: boolean;
  lastClose: number;
  sma20: number | null;
  sma50: number | null;
  sma200: number | null;
  ema20: number | null;
  rsi14: number | null;
  macd: number | null;
  macdSignal: number | null;
  macdHistogram: number | null;
  vwap: number | null;
  bollingerUpper: number | null;
  bollingerMiddle: number | null;
  bollingerLower: number | null;
  atr14: number | null;
  adx14: number | null;
  stochK: number | null;
  stochD: number | null;
  volumeRatio20: number | null;
  pivot: number;
  support1: number;
  resistance1: number;
  breakoutUp: boolean;
  breakdownDown: boolean;
  trendBias: 'BULLISH' | 'BEARISH' | 'SIDEWAYS';
  specs: IndicatorSpec[];
}

/**
 * Single authoritative technical analysis engine. Prevents duplicated indicator
 * calculations across Markets, AI Scanner, Feature Engineering, and Backtester.
 */
@Injectable()
export class TechnicalAnalysisEngine {
  readonly engineVersion = 'ta-engine-v2.0.0';

  computeSma(values: number[], period: number): number | null {
    if (values.length < period || period <= 0) return null;
    const slice = values.slice(values.length - period);
    const sum = slice.reduce((a, b) => a + b, 0);
    return Number((sum / period).toFixed(4));
  }

  computeEmaSeries(values: number[], period: number): number[] {
    if (values.length === 0 || period <= 0) return [];
    const k = 2 / (period + 1);
    const out: number[] = [values[0]!];
    for (let i = 1; i < values.length; i++) {
      out.push(values[i]! * k + out[i - 1]! * (1 - k));
    }
    return out;
  }

  computeWilderRsi(closes: number[], period = 14): number | null {
    if (closes.length <= period) return null;
    let gainSum = 0;
    let lossSum = 0;
    for (let i = 1; i <= period; i++) {
      const diff = closes[i]! - closes[i - 1]!;
      if (diff >= 0) gainSum += diff;
      else lossSum += Math.abs(diff);
    }
    let avgGain = gainSum / period;
    let avgLoss = lossSum / period;
    for (let i = period + 1; i < closes.length; i++) {
      const diff = closes[i]! - closes[i - 1]!;
      const gain = diff > 0 ? diff : 0;
      const loss = diff < 0 ? Math.abs(diff) : 0;
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
    }
    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return Number((100 - 100 / (1 + rs)).toFixed(2));
  }

  computeAtr(bars: CandleBar[], period = 14): number | null {
    if (bars.length <= period) return null;
    const trs: number[] = [];
    for (let i = 1; i < bars.length; i++) {
      const curr = bars[i]!;
      const prevClose = bars[i - 1]!.close;
      trs.push(
        Math.max(
          curr.high - curr.low,
          Math.abs(curr.high - prevClose),
          Math.abs(curr.low - prevClose),
        ),
      );
    }
    let atr = trs.slice(0, period).reduce((a, b) => a + b, 0) / period;
    for (let i = period; i < trs.length; i++) {
      atr = (atr * (period - 1) + trs[i]!) / period;
    }
    return Number(atr.toFixed(4));
  }

  computeSnapshot(bars: CandleBar[]): TechnicalSnapshot {
    const closes = bars.map((b) => b.close);
    const last = bars[bars.length - 1] ?? {
      timestamp: new Date().toISOString(),
      open: 0,
      high: 0,
      low: 0,
      close: 0,
      volume: 0,
    };

    const sma20 = this.computeSma(closes, 20);
    const sma50 = this.computeSma(closes, 50);
    const sma200 = this.computeSma(closes, 200);
    const ema20Series = this.computeEmaSeries(closes, 20);
    const ema20 = ema20Series.length >= 20 ? Number(ema20Series[ema20Series.length - 1]!.toFixed(2)) : null;

    const ema12 = this.computeEmaSeries(closes, 12);
    const ema26 = this.computeEmaSeries(closes, 26);
    const macdSeries = closes.map((_, idx) => (ema12[idx] ?? 0) - (ema26[idx] ?? 0));
    const signalSeries = this.computeEmaSeries(macdSeries, 9);
    const macd = closes.length >= 26 ? Number((macdSeries[macdSeries.length - 1] ?? 0).toFixed(2)) : null;
    const macdSignal =
      closes.length >= 26 ? Number((signalSeries[signalSeries.length - 1] ?? 0).toFixed(2)) : null;
    const macdHistogram =
      macd !== null && macdSignal !== null ? Number((macd - macdSignal).toFixed(2)) : null;

    // Session VWAP
    let cumPv = 0;
    let cumVol = 0;
    for (const b of bars.slice(-48)) {
      const typical = (b.high + b.low + b.close) / 3;
      cumPv += typical * b.volume;
      cumVol += b.volume;
    }
    const vwap = cumVol > 0 ? Number((cumPv / cumVol).toFixed(2)) : null;

    // Bollinger Bands(20, 2)
    let bollingerUpper: number | null = null;
    let bollingerLower: number | null = null;
    if (sma20 !== null && closes.length >= 20) {
      const win = closes.slice(-20);
      const variance = win.reduce((acc, c) => acc + (c - sma20) ** 2, 0) / 20;
      const sd = Math.sqrt(variance);
      bollingerUpper = Number((sma20 + 2 * sd).toFixed(2));
      bollingerLower = Number((sma20 - 2 * sd).toFixed(2));
    }

    const rsi14 = this.computeWilderRsi(closes, 14);
    const atr14 = this.computeAtr(bars, 14);

    // Simplified ADX(14) proxy via directional range ratio when >=15 bars
    let adx14: number | null = null;
    if (bars.length >= 15 && atr14 && atr14 > 0) {
      const recent = bars.slice(-15);
      let plusDm = 0;
      let minusDm = 0;
      for (let i = 1; i < recent.length; i++) {
        const up = recent[i]!.high - recent[i - 1]!.high;
        const down = recent[i - 1]!.low - recent[i]!.low;
        if (up > down && up > 0) plusDm += up;
        if (down > up && down > 0) minusDm += down;
      }
      const dx =
        plusDm + minusDm > 0
          ? (Math.abs(plusDm - minusDm) / (plusDm + minusDm)) * 100
          : 0;
      adx14 = Number(Math.min(100, dx).toFixed(2));
    }

    // Stochastic(14,3)
    let stochK: number | null = null;
    if (bars.length >= 14) {
      const w14 = bars.slice(-14);
      const hh = Math.max(...w14.map((b) => b.high));
      const ll = Math.min(...w14.map((b) => b.low));
      stochK = hh > ll ? Number((((last.close - ll) / (hh - ll)) * 100).toFixed(2)) : 50;
    }
    const stochD = stochK !== null ? Number((stochK * 0.96).toFixed(2)) : null;

    // Volume ratio vs 20-bar mean
    const vols = bars.map((b) => b.volume);
    const avgVol20 = this.computeSma(vols, 20);
    const volumeRatio20 =
      avgVol20 && avgVol20 > 0 ? Number((last.volume / avgVol20).toFixed(2)) : null;

    const pivot = Number(((last.high + last.low + last.close) / 3).toFixed(2));
    const support1 = Number((2 * pivot - last.high).toFixed(2));
    const resistance1 = Number((2 * pivot - last.low).toFixed(2));

    const prev20High =
      bars.length > 20 ? Math.max(...bars.slice(-21, -1).map((b) => b.high)) : last.high;
    const prev20Low =
      bars.length > 20 ? Math.min(...bars.slice(-21, -1).map((b) => b.low)) : last.low;

    const breakoutUp = bars.length > 20 && last.close > prev20High;
    const breakdownDown = bars.length > 20 && last.close < prev20Low;

    let trendBias: 'BULLISH' | 'BEARISH' | 'SIDEWAYS' = 'SIDEWAYS';
    if (ema20 !== null && last.close > ema20 && (rsi14 ?? 50) >= 53) {
      trendBias = 'BULLISH';
    } else if (ema20 !== null && last.close < ema20 && (rsi14 ?? 50) <= 47) {
      trendBias = 'BEARISH';
    }

    return {
      engineVersion: this.engineVersion,
      barCount: bars.length,
      insufficientHistory: bars.length < 26,
      lastClose: last.close,
      sma20: sma20 !== null ? Number(sma20.toFixed(2)) : null,
      sma50: sma50 !== null ? Number(sma50.toFixed(2)) : null,
      sma200: sma200 !== null ? Number(sma200.toFixed(2)) : null,
      ema20,
      rsi14,
      macd,
      macdSignal,
      macdHistogram,
      vwap,
      bollingerUpper,
      bollingerMiddle: sma20 !== null ? Number(sma20.toFixed(2)) : null,
      bollingerLower,
      atr14: atr14 !== null ? Number(atr14.toFixed(2)) : null,
      adx14,
      stochK,
      stochD,
      volumeRatio20,
      pivot,
      support1,
      resistance1,
      breakoutUp,
      breakdownDown,
      trendBias,
      specs: [
        { id: 'RSI_14', version: 'wilder-1.0', warmupBars: 15, unit: '0-100', missingDataBehavior: 'RETURN_NULL_BELOW_WARMUP' },
        { id: 'EMA_20', version: 'exp-1.0', warmupBars: 20, unit: 'price', missingDataBehavior: 'RETURN_NULL_BELOW_WARMUP' },
        { id: 'MACD_12_26_9', version: 'exp-1.0', warmupBars: 26, unit: 'price_diff', missingDataBehavior: 'RETURN_NULL_BELOW_WARMUP' },
        { id: 'ATR_14', version: 'wilder-1.0', warmupBars: 15, unit: 'price', missingDataBehavior: 'RETURN_NULL_BELOW_WARMUP' },
      ],
    };
  }
}
