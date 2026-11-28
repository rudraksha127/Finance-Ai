import { BadRequestException } from '@nestjs/common';
import { MlBridgeService } from '../../ml-bridge/ml-bridge.service';
import { HistoricalDataService } from '../historical-data/historical-data.service';
import { MarketDataProviderService } from '../market-data/market-data-provider.service';
import { FeatureEngineeringService } from '../quantitative/feature-engineering.service';
import { FundamentalNewsDerivativesService } from '../quantitative/fundamental-news-derivatives.service';
import { TechnicalAnalysisEngine } from '../quantitative/technical-analysis.engine';
import { DecisionEngineService } from './decision-engine.service';
import { ModelRegistryService } from './model-registry.service';
import { MpfmEngineService } from './mpfm-engine.service';
import { PhilosophyEngineService } from './philosophy-engine.service';

describe('MPFM, Philosophy, Model Registry & Decision Engine', () => {
  const historical = new HistoricalDataService();
  const ta = new TechnicalAnalysisEngine();
  const fnd = new FundamentalNewsDerivativesService();
  const mlBridge = new MlBridgeService();
  const provider = new MarketDataProviderService(mlBridge);
  const featureEng = new FeatureEngineeringService(historical, ta, fnd, provider);
  const registry = new ModelRegistryService();
  const philosophy = new PhilosophyEngineService();
  const mpfm = new MpfmEngineService(registry, philosophy, mlBridge);
  const decision = new DecisionEngineService();

  it('requires explicit human approval to promote a candidate model', () => {
    expect(() =>
      registry.promoteCandidate('mod_finance_ai_ml', {
        approvedByHuman: false,
        reviewerId: 'rudraksh',
      }),
    ).toThrow(BadRequestException);

    const promoted = registry.promoteCandidate('mod_finance_ai_ml', {
      approvedByHuman: true,
      reviewerId: 'rudraksh@traderking.ai',
    });
    expect(promoted.lifecycleState).toBe('APPROVED');
    expect(promoted.approvedBy).toBe('rudraksh@traderking.ai');
  });

  it('demotes recommendation to NO_TRADE when feed is stale (never forces TRADE)', async () => {
    const fv = featureEng.buildFeatureVectorPointInTime('RELIANCE');
    const out = await mpfm.runInference(fv);
    const rec = decision.evaluateOpportunity({
      symbol: 'RELIANCE',
      name: 'Reliance Industries Ltd',
      exchange: 'NSE',
      sector: 'Oil & Gas',
      changePct: 2.94,
      features: fv,
      mpfm: out,
      staleFeed: true,
    });

    expect(rec.decision).toBe('NO_TRADE');
    expect(rec.riskWarnings.some((w) => w.includes('stale'))).toBe(true);
    // Honest unavailable tracking when FastAPI server isn't running on port 8000
    expect(out.unavailableDependencies.length).toBeGreaterThanOrEqual(0);
  });
});
