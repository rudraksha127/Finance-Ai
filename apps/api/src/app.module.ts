import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CorrelationLoggingMiddleware } from './common/correlation.middleware';
import { MlBridgeModule } from './ml-bridge/ml-bridge.module';
import { AiScannerModule } from './modules/ai-scanner/ai-scanner.module';
import { AuthModule } from './modules/auth/auth.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { JournalModule } from './modules/journal/journal.module';
import { MarketsModule } from './modules/markets/markets.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { OnboardingModule } from './modules/onboarding/onboarding.module';
import { PortfolioModule } from './modules/portfolio/portfolio.module';
import { QuantCoreModule } from './modules/quant-core/quant-core.module';
import { ResearchModule } from './modules/research/research.module';
import { SettingsModule } from './modules/settings/settings.module';
import { SystemModule } from './modules/system/system.module';
import { TradePlannerModule } from './modules/trade-planner/trade-planner.module';
import { WatchlistsModule } from './modules/watchlists/watchlists.module';
import { PersistenceModule } from './persistence/persistence.module';
import { RealtimeModule } from './realtime/realtime.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: Number(process.env.RATE_LIMIT_TTL_MS || 60_000),
        limit: Number(process.env.RATE_LIMIT_MAX || 180),
      },
    ]),
    PersistenceModule,
    MlBridgeModule,
    RealtimeModule,
    QuantCoreModule,
    AuthModule,
    OnboardingModule,
    MarketsModule,
    WatchlistsModule,
    AiScannerModule,
    TradePlannerModule,
    PortfolioModule,
    NotificationsModule,
    ResearchModule,
    JournalModule,
    SettingsModule,
    DashboardModule,
    SystemModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorrelationLoggingMiddleware).forRoutes('*');
  }
}
