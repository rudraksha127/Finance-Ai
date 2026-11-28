import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../common/auth.guard';
import { ECONOMIC_EVENTS_CATALOG } from '../../data/market-catalog';
import { MarketsService } from './markets.service';

@Controller('markets')
@UseGuards(AuthGuard)
export class MarketsController {
  constructor(private readonly service: MarketsService) {}

  @Get('overview')
  getOverview() {
    return this.service.getOverview();
  }

  @Get('indices-sectors')
  async getIndicesSectors() {
    const overview = await this.service.getOverview();
    const breadth = this.service.getBreadth();
    return {
      indianIndices: overview.indianIndices,
      globalIndices: overview.globalIndices,
      sectors: overview.sectors,
      breadth,
    };
  }

  @Get('breadth')
  getBreadth() {
    return this.service.getBreadth();
  }

  @Get('movers')
  getMovers(@Query('exchange') exchange?: string, @Query('segment') segment?: string) {
    return this.service.getMovers({ exchange, segment });
  }

  @Get('economic-calendar')
  getEconomicCalendar(
    @Query('country') country?: string,
    @Query('impact') impact?: string,
  ) {
    const events = ECONOMIC_EVENTS_CATALOG.filter((ev) => {
      if (country && country !== 'ALL' && ev.country !== country) return false;
      if (impact && impact !== 'ALL' && ev.impact !== impact) return false;
      return true;
    });
    return { events };
  }

  @Get('screener')
  screen(
    @Query('search') search?: string,
    @Query('exchange') exchange?: string,
    @Query('sector') sector?: string,
    @Query('marketCap') marketCap?: string,
    @Query('minRsi') minRsi?: string,
    @Query('maxRsi') maxRsi?: string,
    @Query('maxPe') maxPe?: string,
    @Query('minRoe') minRoe?: string,
    @Query('minChangePct') minChangePct?: string,
  ) {
    return {
      items: this.service.screenInstruments({
        search,
        exchange,
        sector,
        marketCap,
        minRsi: minRsi ? Number(minRsi) : undefined,
        maxRsi: maxRsi ? Number(maxRsi) : undefined,
        maxPe: maxPe ? Number(maxPe) : undefined,
        minRoe: minRoe ? Number(minRoe) : undefined,
        minChangePct: minChangePct ? Number(minChangePct) : undefined,
      }),
    };
  }

  @Get('instruments/:symbol')
  getInstrument(@Param('symbol') symbol: string) {
    return this.service.getInstrumentDetail(symbol);
  }

  @Get('candles/:symbol')
  getCandles(@Param('symbol') symbol: string) {
    return this.service.getCandles(symbol);
  }

  @Get('technical/:symbol')
  getTechnical(@Param('symbol') symbol: string) {
    return this.service.getInstrumentDetail(symbol);
  }

  @Get('depth/:symbol')
  getDepth(@Param('symbol') symbol: string) {
    return this.service.getMarketDepth(symbol);
  }

  @Get('options-chain/:symbol')
  getOptionsChain(@Param('symbol') symbol: string) {
    return this.service.getOptionsChain(symbol);
  }

  @Get('futures')
  getFutures() {
    return { contracts: this.service.getFuturesContracts() };
  }
}
