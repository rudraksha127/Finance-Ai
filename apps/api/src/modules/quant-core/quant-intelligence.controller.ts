import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { MarketExchange } from '@trader-king/contracts';
import {
  AuthGuard,
  AuthenticatedPrincipal,
  CurrentUser,
} from '../../common/auth.guard';
import { SystemMetricsService } from '../../common/correlation.middleware';
import { HistoricalDataService } from '../historical-data/historical-data.service';
import { DecisionEngineService } from '../intelligence/decision-engine.service';
import { ModelRegistryService } from '../intelligence/model-registry.service';
import { MpfmEngineService } from '../intelligence/mpfm-engine.service';
import { PhilosophyEngineService } from '../intelligence/philosophy-engine.service';
import { MarketCalendarService } from '../market-calendar/market-calendar.service';
import {
  MarketDataProviderService,
  type MarketTickEvent,
} from '../market-data/market-data-provider.service';
import { FeatureEngineeringService } from '../quantitative/feature-engineering.service';
import { FundamentalNewsDerivativesService } from '../quantitative/fundamental-news-derivatives.service';
import { SecurityMasterService } from '../security-master/security-master.service';
import { BackgroundWorkersService } from '../workers/background-workers.service';

@Controller()
export class QuantIntelligenceController {
  constructor(
    private readonly securityMaster: SecurityMasterService,
    private readonly calendar: MarketCalendarService,
    private readonly provider: MarketDataProviderService,
    private readonly historical: HistoricalDataService,
    private readonly featureEng: FeatureEngineeringService,
    private readonly fnd: FundamentalNewsDerivativesService,
    private readonly philosophy: PhilosophyEngineService,
    private readonly mpfm: MpfmEngineService,
    private readonly decision: DecisionEngineService,
    private readonly registry: ModelRegistryService,
    private readonly workers: BackgroundWorkersService,
    private readonly metrics: SystemMetricsService,
  ) {}

  @Get('security-master')
  listInstruments(
    @Query('exchange') exchange?: string,
    @Query('assetClass') assetClass?: string,
    @Query('universe') universe?: string,
    @Query('search') search?: string,
  ) {
    return {
      items: this.securityMaster.listAll({ exchange, assetClass, universe, search }),
    };
  }

  @Get('security-master/:symbol')
  resolveInstrument(
    @Param('symbol') symbol: string,
    @Query('exchange') exchange?: MarketExchange,
  ) {
    return this.securityMaster.resolve(symbol, exchange);
  }

  @Get('market-calendar')
  getAllCalendars() {
    return { exchanges: this.calendar.getAllStatuses() };
  }

  @Get('market-calendar/:exchange')
  getExchangeCalendar(@Param('exchange') exchange: MarketExchange) {
    return this.calendar.getExchangeStatus(exchange);
  }

  @Get('market-data/health')
  @UseGuards(AuthGuard)
  getProviderHealth() {
    return this.provider.getIngestionHealth();
  }

  @Post('market-data/ticks')
  @UseGuards(AuthGuard)
  ingestTick(@Body() tick: MarketTickEvent) {
    return this.provider.ingestTick(tick);
  }

  @Get('historical/:symbol')
  @UseGuards(AuthGuard)
  getPointInTimeHistory(
    @Param('symbol') symbol: string,
    @Query('asOf') asOf?: string,
  ) {
    const asOfDate = asOf ? new Date(asOf) : new Date('2099-01-01T00:00:00.000Z');
    return {
      symbol: symbol.toUpperCase(),
      asOf: asOfDate.toISOString(),
      bars: this.historical.queryPointInTimeBars(symbol, asOfDate, true),
    };
  }

  @Get('corporate-actions')
  @UseGuards(AuthGuard)
  getCorporateActions(@Query('symbol') symbol?: string) {
    return { items: this.historical.listCorporateActions(symbol) };
  }

  @Get('intelligence/mpfm/:symbol')
  @UseGuards(AuthGuard)
  async evaluateMpfm(@Param('symbol') symbol: string) {
    const inst = this.securityMaster.resolve(symbol);
    const fv = this.featureEng.buildFeatureVectorPointInTime(inst.symbol);
    const mpfmResult = await this.mpfm.runInference(fv);
    const philosophyEval = this.philosophy.evaluateAll(fv);
    const opportunity = this.decision.evaluateOpportunity({
      symbol: inst.symbol,
      name: inst.name,
      exchange: inst.exchange,
      sector: inst.sector,
      changePct: fv.statistical.return1BarPct,
      features: fv,
      mpfm: mpfmResult,
      staleFeed: this.provider.isFeedStale(inst.symbol),
    });
    return {
      instrument: inst,
      features: fv,
      mpfm: mpfmResult,
      philosophies: philosophyEval,
      recommendation: opportunity,
    };
  }

  @Get('intelligence/models')
  @UseGuards(AuthGuard)
  listModels() {
    return { models: this.registry.listModels() };
  }

  @Post('intelligence/models/:id/promote')
  @UseGuards(AuthGuard)
  promoteModel(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body() body: { approvedByHuman?: boolean },
  ) {
    return this.registry.promoteCandidate(id, {
      approvedByHuman: Boolean(body?.approvedByHuman),
      reviewerId: user.email,
    });
  }

  @Get('intelligence/news')
  @UseGuards(AuthGuard)
  getNormalizedNews() {
    return { items: this.fnd.ingestAndNormalizeNews() };
  }

  @Get('workers/status')
  @UseGuards(AuthGuard)
  getWorkerStatus() {
    return { workers: this.workers.getStatuses() };
  }

  @Post('workers/run-cycle')
  @UseGuards(AuthGuard)
  runWorkerCycle() {
    return this.workers.runCycle();
  }

  @Get('system/metrics')
  @UseGuards(AuthGuard)
  getSystemMetrics() {
    return {
      httpLatency: this.metrics.getSnapshot(),
      ingestion: this.provider.getIngestionHealth(),
      workers: this.workers.getStatuses(),
    };
  }
}
