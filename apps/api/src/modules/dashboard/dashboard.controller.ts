import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard, AuthenticatedPrincipal, CurrentUser } from '../../common/auth.guard';
import { AiScannerService } from '../ai-scanner/ai-scanner.service';
import { MarketCalendarService } from '../market-calendar/market-calendar.service';
import { MarketsService } from '../markets/markets.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PortfolioService } from '../portfolio/portfolio.service';
import { BackgroundWorkersService } from '../workers/background-workers.service';

@Controller('dashboard')
@UseGuards(AuthGuard)
export class DashboardController {
  constructor(
    private readonly markets: MarketsService,
    private readonly scanner: AiScannerService,
    private readonly portfolio: PortfolioService,
    private readonly notifications: NotificationsService,
    private readonly calendar: MarketCalendarService,
    private readonly workers: BackgroundWorkersService,
  ) {}

  @Get('summary')
  async summary(@CurrentUser() user: AuthenticatedPrincipal) {
    const [overview, breadth, niftyCandles, scanResult, portfolioOverview, notifData] =
      await Promise.all([
        this.markets.getOverview(),
        Promise.resolve(this.markets.getBreadth()),
        this.markets.getCandles('NIFTY50'),
        this.scanner.scan(),
        this.portfolio.getOverview(user.userId),
        this.notifications.listNotifications(user.userId, {}),
      ]);

    return {
      meta: overview.meta,
      marketStatus: overview.marketStatus,
      exchangeCalendars: this.calendar.getAllStatuses(),
      workerStatuses: this.workers.getStatuses(),
      indianIndices: overview.indianIndices.slice(0, 4),
      breadth,
      niftyCandles: niftyCandles.bars,
      scannerSummary: scanResult.summary,
      topOpportunities: scanResult.items,
      portfolioSummary: {
        totalValue: portfolioOverview.totalValue,
        investedAmount: portfolioOverview.investedAmount,
        dayPnl: portfolioOverview.dayPnl,
        dayPnlPct: portfolioOverview.dayPnlPct,
        overallPnl: portfolioOverview.overallPnl,
        overallPnlPct: portfolioOverview.overallPnlPct,
        cashAvailable: portfolioOverview.cashAvailable,
      },
      unreadNotificationsCount: notifData.unreadCount,
      aiMarketInsight:
        'Market is in a cautious uptrend with broad NSE participation (58.9% advancing). Banking and IT show constructive leadership; prioritize quality setups with strict stop-loss discipline.',
    };
  }
}
