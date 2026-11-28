import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { ProblemDetailsFilter } from '../src/common/problem-details.filter';

describe('Trader King Backend End-to-End Integration & Failure Suite', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalFilters(new ProblemDetailsFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('serves health, readiness, security master, and market calendar with x-request-id', async () => {
    const health = await request(app.getHttpServer())
      .get('/api/v1/system/health')
      .expect(200);
    expect(health.body.status).toBe('ok');
    expect(health.headers['x-request-id']).toBeDefined();

    await request(app.getHttpServer()).get('/api/v1/system/live').expect(200);
    await request(app.getHttpServer()).get('/api/v1/system/ready').expect(200);

    const smRes = await request(app.getHttpServer())
      .get('/api/v1/security-master/RELIANCE')
      .expect(200);
    expect(smRes.body.canonicalId).toBe('TK-NSE-EQ-RELIANCE');

    const calRes = await request(app.getHttpServer())
      .get('/api/v1/market-calendar')
      .expect(200);
    expect(calRes.body.exchanges).toHaveLength(4);
  });

  it('executes full demo auth -> MPFM -> Planner -> Research Backtest -> Workers -> Session Refresh', async () => {
    const agent = request.agent(app.getHttpServer());

    // Unauthenticated guard rejection
    await agent.get('/api/v1/dashboard/summary').expect(401);

    // Demo login
    const loginRes = await agent.post('/api/v1/auth/demo-login').expect(200);
    expect(loginRes.body.user.email).toBe('demo@traderking.ai');

    // MPFM multi-specialist inference
    const mpfmRes = await agent.get('/api/v1/intelligence/mpfm/RELIANCE').expect(200);
    expect(mpfmRes.body.mpfm.specialistOutputs.length).toBeGreaterThanOrEqual(7);
    expect(['TRADE', 'WAIT', 'NO_TRADE']).toContain(mpfmRes.body.recommendation.decision);

    // Bar-by-bar backtest with realistic metrics
    const btRes = await agent
      .post('/api/v1/research/backtests/run')
      .send({
        strategyId: 'strat_mpfm_momentum',
        symbol: 'RELIANCE',
        startDate: '2026-08-01',
        endDate: '2026-11-27',
        initialCapital: 500000,
        slippageBps: 5,
        commissionPct: 0.03,
      })
      .expect(201);
    expect(btRes.body.quantMetrics).toBeDefined();
    expect(btRes.body.quantMetrics.brierScore).toBeGreaterThanOrEqual(0);

    // Manual Trade Planner + authoritative sizing + invalidation guardrail check
    await agent
      .post('/api/v1/trade-planner')
      .send({
        symbol: 'RELIANCE',
        direction: 'BULLISH',
        decisionAtPlan: 'TRADE',
        entryPrice: 2510,
        entryRangeLow: 2505,
        entryRangeHigh: 2515,
        targetPrice: 2580,
        stopLoss: 2480,
        accountCapital: 500000,
        riskPerTradePct: 1.5,
        invalidationRule: '',
      })
      .expect(400);

    const tpRes = await agent
      .post('/api/v1/trade-planner')
      .send({
        symbol: 'RELIANCE',
        direction: 'BULLISH',
        decisionAtPlan: 'TRADE',
        entryPrice: 2510,
        entryRangeLow: 2505,
        entryRangeHigh: 2515,
        targetPrice: 2580,
        stopLoss: 2480,
        accountCapital: 500000,
        riskPerTradePct: 1.5,
        invalidationRule: 'Close below 2480 on 15m candle',
      })
      .expect(201);
    expect(tpRes.body.recommendedQuantity).toBe(250);

    // Options Chain includes computed Black-Scholes Greeks
    const optRes = await agent.get('/api/v1/markets/options-chain/NIFTY50').expect(200);
    expect(optRes.body.strikes[0].callGreeks.delta).toBeDefined();

    // Manual Position capture
    const posRes = await agent
      .post('/api/v1/portfolio/positions')
      .send({
        symbol: 'INFY',
        side: 'LONG',
        quantity: 25,
        avgEntryPrice: 1560,
        stopLoss: 1535,
        targetPrice: 1615,
      })
      .expect(201);
    expect(posRes.body.symbol).toBe('INFY');

    // Background worker sweep
    const workerRes = await agent.post('/api/v1/workers/run-cycle').expect(201);
    expect(workerRes.body.evaluatedQuotes).toBeGreaterThan(0);

    // Refresh token rotation & logout revocation
    await agent.post('/api/v1/auth/refresh').expect(200);
    await agent.post('/api/v1/auth/logout').expect(200);
    await agent.get('/api/v1/dashboard/summary').expect(401);
  });

  it('enforces brute-force account lockout after 5 invalid login attempts', async () => {
    const email = `locktest_${Date.now()}@traderking.ai`;
    for (let i = 0; i < 5; i++) {
      await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ identifier: email, password: 'WrongPassword1!' })
        .expect(401);
    }
    const locked = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier: email, password: 'WrongPassword1!' })
      .expect(429);
    expect(locked.body.detail).toContain('locked');
  });
});
