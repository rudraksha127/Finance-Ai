import { Global, Module } from '@nestjs/common';
import { SystemMetricsService } from '../../common/correlation.middleware';
import { HistoricalDataService } from '../historical-data/historical-data.service';
import { DecisionEngineService } from '../intelligence/decision-engine.service';
import { ModelRegistryService } from '../intelligence/model-registry.service';
import { MpfmEngineService } from '../intelligence/mpfm-engine.service';
import { PhilosophyEngineService } from '../intelligence/philosophy-engine.service';
import { MarketCalendarService } from '../market-calendar/market-calendar.service';
import { MarketDataProviderService } from '../market-data/market-data-provider.service';
import { FeatureEngineeringService } from '../quantitative/feature-engineering.service';
import { FundamentalNewsDerivativesService } from '../quantitative/fundamental-news-derivatives.service';
import { TechnicalAnalysisEngine } from '../quantitative/technical-analysis.engine';
import { SecurityMasterService } from '../security-master/security-master.service';
import { BackgroundWorkersService } from '../workers/background-workers.service';
import { QuantIntelligenceController } from './quant-intelligence.controller';

const PROVIDERS = [
  SystemMetricsService,
  SecurityMasterService,
  MarketCalendarService,
  MarketDataProviderService,
  HistoricalDataService,
  TechnicalAnalysisEngine,
  FundamentalNewsDerivativesService,
  FeatureEngineeringService,
  ModelRegistryService,
  PhilosophyEngineService,
  MpfmEngineService,
  DecisionEngineService,
  BackgroundWorkersService,
];

@Global()
@Module({
  controllers: [QuantIntelligenceController],
  providers: PROVIDERS,
  exports: PROVIDERS,
})
export class QuantCoreModule {}
