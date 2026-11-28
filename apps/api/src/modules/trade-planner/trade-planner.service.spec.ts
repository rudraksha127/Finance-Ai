import { TradePlannerService } from './trade-planner.service';
import type { PersistenceService } from '../../persistence/persistence.service';

describe('TradePlannerService', () => {
  const mockPersistence = {
    getWorkspace: jest.fn(),
    saveWorkspace: jest.fn(),
  } as unknown as PersistenceService;

  const service = new TradePlannerService(mockPersistence);

  it('computes authoritative quantity and healthy R:R for bullish setup', () => {
    const res = service.calculateRisk({
      symbol: 'RELIANCE',
      direction: 'BULLISH',
      accountCapital: 500000,
      riskPerTradePct: 1.5,
      entryPrice: 2500,
      stopLoss: 2475,
      targetPrice: 2550,
    });

    expect(res.riskAmount).toBe(7500);
    expect(res.stopDistance).toBe(25);
    expect(res.recommendedQuantity).toBe(300);
    expect(res.riskRewardRatio).toBe(2);
    expect(res.verdict).toBe('HEALTHY_RR');
  });

  it('rejects invalid bullish stop loss above entry', () => {
    const res = service.calculateRisk({
      symbol: 'RELIANCE',
      direction: 'BULLISH',
      accountCapital: 500000,
      riskPerTradePct: 1,
      entryPrice: 2500,
      stopLoss: 2520,
      targetPrice: 2600,
    });

    expect(res.verdict).toBe('INVALID_LEVELS');
    expect(res.recommendedQuantity).toBe(0);
    expect(res.warnings.length).toBeGreaterThan(0);
  });

  it('flags low risk-reward setups below 1.5:1', () => {
    const res = service.calculateRisk({
      symbol: 'TCS',
      direction: 'BULLISH',
      accountCapital: 500000,
      riskPerTradePct: 1,
      entryPrice: 4000,
      stopLoss: 3900,
      targetPrice: 4100,
    });

    expect(res.riskRewardRatio).toBe(1);
    expect(res.verdict).toBe('LOW_RR_WARNING');
  });
});
