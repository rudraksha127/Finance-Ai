import { Module } from '@nestjs/common';
import { AiScannerModule } from '../ai-scanner/ai-scanner.module';
import { MarketsModule } from '../markets/markets.module';
import { PortfolioModule } from '../portfolio/portfolio.module';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [MarketsModule, AiScannerModule, PortfolioModule],
  controllers: [DashboardController],
})
export class DashboardModule {}
