import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  CalculateRiskInput,
  CreateTradePlanInput,
  RiskCalculationResult,
  TradePlanRecord,
} from '@trader-king/contracts';
import { PersistenceService } from '../../persistence/persistence.service';

@Injectable()
export class TradePlannerService {
  constructor(private readonly persistence: PersistenceService) {}

  /**
   * Authoritative risk and position-sizing math. Never delegates sizing math solely to client UI.
   */
  calculateRisk(input: CalculateRiskInput): RiskCalculationResult {
    const warnings: string[] = [];
    const isBull = input.direction === 'BULLISH';
    const validStop = isBull ? input.stopLoss < input.entryPrice : input.stopLoss > input.entryPrice;
    const validTarget = isBull
      ? input.targetPrice > input.entryPrice
      : input.targetPrice < input.entryPrice;

    if (!validStop || !validTarget) {
      return {
        symbol: input.symbol,
        direction: input.direction,
        riskAmount: 0,
        stopDistance: 0,
        stopDistancePct: 0,
        rewardDistance: 0,
        riskRewardRatio: 0,
        recommendedQuantity: 0,
        positionExposure: 0,
        exposurePctOfCapital: 0,
        expectedProfitAtTarget: 0,
        expectedLossAtStop: 0,
        verdict: 'INVALID_LEVELS',
        warnings: [
          isBull
            ? 'For a bullish setup, Stop-Loss must be below Entry and Target must be above Entry.'
            : 'For a bearish setup, Stop-Loss must be above Entry and Target must be below Entry.',
        ],
      };
    }

    const stopDistance = Math.abs(input.entryPrice - input.stopLoss);
    const rewardDistance = Math.abs(input.targetPrice - input.entryPrice);
    const riskRewardRatio = Number((rewardDistance / stopDistance).toFixed(2));
    const riskAmount = Number(((input.accountCapital * input.riskPerTradePct) / 100).toFixed(2));
    const recommendedQuantity = Math.max(1, Math.floor(riskAmount / stopDistance));
    const positionExposure = Number((recommendedQuantity * input.entryPrice).toFixed(2));
    const exposurePctOfCapital = Number(((positionExposure / input.accountCapital) * 100).toFixed(1));

    if (riskRewardRatio < 1.5) {
      warnings.push(`Risk/Reward is ${riskRewardRatio}:1, below recommended 1.5:1 threshold.`);
    }
    if (exposurePctOfCapital > 40) {
      warnings.push(`Position exposure (${exposurePctOfCapital}% of capital) is concentrated.`);
    }

    return {
      symbol: input.symbol,
      direction: input.direction,
      riskAmount,
      stopDistance: Number(stopDistance.toFixed(2)),
      stopDistancePct: Number(((stopDistance / input.entryPrice) * 100).toFixed(2)),
      rewardDistance: Number(rewardDistance.toFixed(2)),
      riskRewardRatio,
      recommendedQuantity,
      positionExposure,
      exposurePctOfCapital,
      expectedProfitAtTarget: Number((recommendedQuantity * rewardDistance).toFixed(2)),
      expectedLossAtStop: Number((recommendedQuantity * stopDistance).toFixed(2)),
      verdict: riskRewardRatio >= 1.5 ? 'HEALTHY_RR' : 'LOW_RR_WARNING',
      warnings,
    };
  }

  async listPlans(userId: string): Promise<TradePlanRecord[]> {
    const ws = await this.persistence.getWorkspace(userId);
    const now = Date.now();
    let changed = false;
    for (const plan of ws.tradePlans) {
      if (
        (plan.status === 'DRAFT' || plan.status === 'ACTIVE_TRACKING') &&
        new Date(plan.expiresAt).getTime() < now
      ) {
        plan.status = 'EXPIRED';
        changed = true;
      }
    }
    if (changed) {
      await this.persistence.saveWorkspace(userId, () => {});
    }
    return ws.tradePlans;
  }

  async createPlan(userId: string, input: CreateTradePlanInput): Promise<TradePlanRecord> {
    const ws = await this.persistence.getWorkspace(userId);
    const riskPrefs = ws.riskPreferences;

    if (riskPrefs.requireInvalidationNote && (!input.invalidationRule || input.invalidationRule.trim().length < 5)) {
      throw new BadRequestException(
        'Risk Guardrail: Your profile requires an explicit invalidation rule (min 5 chars) before saving a Trade Plan.',
      );
    }

    if (input.riskPerTradePct > riskPrefs.maxRiskPerTradePct) {
      throw new BadRequestException(
        `Risk Guardrail: Requested ${input.riskPerTradePct}% exceeds your max risk/trade preference (${riskPrefs.maxRiskPerTradePct}%).`,
      );
    }

    const calc = this.calculateRisk({
      symbol: input.symbol,
      accountCapital: input.accountCapital,
      riskPerTradePct: input.riskPerTradePct,
      entryPrice: input.entryPrice,
      stopLoss: input.stopLoss,
      targetPrice: input.targetPrice,
      direction: input.direction,
    });
    if (calc.verdict === 'INVALID_LEVELS') {
      throw new BadRequestException(calc.warnings[0]);
    }
    if (calc.riskRewardRatio < riskPrefs.blockLowRrBelow) {
      throw new BadRequestException(
        `Risk Guardrail: Computed Risk/Reward 1:${calc.riskRewardRatio} is below your configured minimum 1:${riskPrefs.blockLowRrBelow}.`,
      );
    }

    const plan: TradePlanRecord = {
      id: `tp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      symbol: input.symbol.toUpperCase(),
      opportunityId: input.opportunityId,
      direction: input.direction,
      decisionAtPlan: input.decisionAtPlan,
      entryPrice: input.entryPrice,
      entryRangeLow: input.entryRangeLow,
      entryRangeHigh: input.entryRangeHigh,
      targetPrice: input.targetPrice,
      stopLoss: input.stopLoss,
      recommendedQuantity: calc.recommendedQuantity,
      riskRewardRatio: calc.riskRewardRatio,
      riskAmount: calc.riskAmount,
      positionExposure: calc.positionExposure,
      status: 'ACTIVE_TRACKING',
      notes: input.notes,
      invalidationRule: input.invalidationRule,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 4 * 3600_000).toISOString(),
    };

    await this.persistence.saveWorkspace(userId, (draft) => {
      draft.tradePlans.unshift(plan);
    });
    return plan;
  }

  async updatePlanStatus(
    userId: string,
    planId: string,
    status: TradePlanRecord['status'],
  ): Promise<TradePlanRecord> {
    let updated: TradePlanRecord | undefined;
    await this.persistence.saveWorkspace(userId, (ws) => {
      const target = ws.tradePlans.find((p) => p.id === planId);
      if (target) {
        target.status = status;
        updated = target;
      }
    });
    if (!updated) throw new NotFoundException('Trade plan not found');
    return updated;
  }
}
