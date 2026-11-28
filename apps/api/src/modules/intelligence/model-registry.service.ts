import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

export type ModelLifecycleState =
  | 'APPROVED'
  | 'CANDIDATE'
  | 'UNAVAILABLE'
  | 'DEPRECATED';

export interface RegisteredModelRecord {
  id: string;
  name: string;
  domain:
    | 'TECHNICAL'
    | 'MOMENTUM_TREND'
    | 'FUNDAMENTAL'
    | 'MICROSTRUCTURE'
    | 'NEWS_EVENT'
    | 'DERIVATIVES'
    | 'VOLATILITY_REGIME'
    | 'QUANT_FORECAST'
    | 'PHILOSOPHY'
    | 'RISK';
  version: string;
  compatibleFeatureSchema: string;
  lifecycleState: ModelLifecycleState;
  validationMetrics: {
    balancedAccuracy?: number;
    macroF1?: number;
    brierScore?: number;
    sharpe?: number;
  };
  artifactRef: string;
  approvedBy?: string;
  approvedAt?: string;
}

/**
 * Governance registry for specialist models in MPFM. Candidate models cannot replace
 * approved models without explicit human validation approval.
 */
@Injectable()
export class ModelRegistryService {
  private readonly models: RegisteredModelRecord[] = [
    {
      id: 'mod_tech_v2',
      name: 'Multi-Indicator Technical Consensus',
      domain: 'TECHNICAL',
      version: '2.0.0',
      compatibleFeatureSchema: 'fv-2.1.0',
      lifecycleState: 'APPROVED',
      validationMetrics: { balancedAccuracy: 0.61, brierScore: 0.22 },
      artifactRef: 'internal://technical-analysis.engine.ts',
      approvedBy: 'system-baseline',
      approvedAt: '2026-11-01T00:00:00.000Z',
    },
    {
      id: 'mod_mom_v1',
      name: 'Trend & Breakout Momentum Evaluator',
      domain: 'MOMENTUM_TREND',
      version: '1.4.0',
      compatibleFeatureSchema: 'fv-2.1.0',
      lifecycleState: 'APPROVED',
      validationMetrics: { balancedAccuracy: 0.59, sharpe: 1.48 },
      artifactRef: 'internal://philosophy-engine.service.ts',
      approvedBy: 'system-baseline',
      approvedAt: '2026-11-01T00:00:00.000Z',
    },
    {
      id: 'mod_fund_v1',
      name: 'Point-in-Time Quality & Valuation Model',
      domain: 'FUNDAMENTAL',
      version: '1.2.0',
      compatibleFeatureSchema: 'fv-2.1.0',
      lifecycleState: 'APPROVED',
      validationMetrics: { balancedAccuracy: 0.58 },
      artifactRef: 'internal://fundamental-news-derivatives.service.ts',
      approvedBy: 'system-baseline',
      approvedAt: '2026-11-01T00:00:00.000Z',
    },
    {
      id: 'mod_micro_v1',
      name: 'VWAP & Volume Imbalance Microstructure Model',
      domain: 'MICROSTRUCTURE',
      version: '1.1.0',
      compatibleFeatureSchema: 'fv-2.1.0',
      lifecycleState: 'APPROVED',
      validationMetrics: { balancedAccuracy: 0.57 },
      artifactRef: 'internal://feature-engineering.service.ts',
      approvedBy: 'system-baseline',
      approvedAt: '2026-11-01T00:00:00.000Z',
    },
    {
      id: 'mod_news_v1',
      name: 'Normalized News & Macro Risk Scorer',
      domain: 'NEWS_EVENT',
      version: '1.0.0',
      compatibleFeatureSchema: 'fv-2.1.0',
      lifecycleState: 'APPROVED',
      validationMetrics: { macroF1: 0.55 },
      artifactRef: 'internal://fundamental-news-derivatives.service.ts',
      approvedBy: 'system-baseline',
      approvedAt: '2026-11-01T00:00:00.000Z',
    },
    {
      id: 'mod_deriv_v1',
      name: 'OI Buildup & Options PCR Context Model',
      domain: 'DERIVATIVES',
      version: '1.0.0',
      compatibleFeatureSchema: 'fv-2.1.0',
      lifecycleState: 'APPROVED',
      validationMetrics: { balancedAccuracy: 0.56 },
      artifactRef: 'internal://fundamental-news-derivatives.service.ts',
      approvedBy: 'system-baseline',
      approvedAt: '2026-11-01T00:00:00.000Z',
    },
    {
      id: 'mod_regime_v1',
      name: 'Realized Volatility & ADX Regime Classifier',
      domain: 'VOLATILITY_REGIME',
      version: '1.3.0',
      compatibleFeatureSchema: 'fv-2.1.0',
      lifecycleState: 'APPROVED',
      validationMetrics: { balancedAccuracy: 0.64 },
      artifactRef: 'internal://feature-engineering.service.ts',
      approvedBy: 'system-baseline',
      approvedAt: '2026-11-01T00:00:00.000Z',
    },
    {
      id: 'mod_finance_ai_ml',
      name: 'Finance-Ai FastAPI ML Ensemble',
      domain: 'QUANT_FORECAST',
      version: 'external-v1',
      compatibleFeatureSchema: 'fv-2.1.0',
      lifecycleState: 'CANDIDATE',
      validationMetrics: { balancedAccuracy: 0.54, brierScore: 0.24 },
      artifactRef: 'http://127.0.0.1:8000/models',
    },
    {
      id: 'mod_phil_v1',
      name: 'Multi-School Philosophy Rule Aggregator',
      domain: 'PHILOSOPHY',
      version: '1.1.0',
      compatibleFeatureSchema: 'fv-2.1.0',
      lifecycleState: 'APPROVED',
      validationMetrics: { sharpe: 1.52 },
      artifactRef: 'internal://philosophy-engine.service.ts',
      approvedBy: 'system-baseline',
      approvedAt: '2026-11-01T00:00:00.000Z',
    },
    {
      id: 'mod_risk_v1',
      name: 'Drawdown, R:R & Liquidity Risk Guard',
      domain: 'RISK',
      version: '2.0.0',
      compatibleFeatureSchema: 'fv-2.1.0',
      lifecycleState: 'APPROVED',
      validationMetrics: { balancedAccuracy: 0.68 },
      artifactRef: 'internal://decision-engine.service.ts',
      approvedBy: 'system-baseline',
      approvedAt: '2026-11-01T00:00:00.000Z',
    },
  ];

  listModels(): RegisteredModelRecord[] {
    return this.models;
  }

  getModel(id: string): RegisteredModelRecord {
    const found = this.models.find((m) => m.id === id);
    if (!found) throw new NotFoundException(`Model ${id} not found`);
    return found;
  }

  promoteCandidate(
    id: string,
    params: { approvedByHuman: boolean; reviewerId: string },
  ): RegisteredModelRecord {
    if (!params.approvedByHuman || !params.reviewerId) {
      throw new BadRequestException(
        'Candidate model promotion requires explicit human approval and reviewer attribution.',
      );
    }
    const model = this.getModel(id);
    if (model.lifecycleState === 'UNAVAILABLE') {
      throw new BadRequestException('Cannot promote an UNAVAILABLE model.');
    }
    model.lifecycleState = 'APPROVED';
    model.approvedBy = params.reviewerId;
    model.approvedAt = new Date().toISOString();
    return model;
  }
}
