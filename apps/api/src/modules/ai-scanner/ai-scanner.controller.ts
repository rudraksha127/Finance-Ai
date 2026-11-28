import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { scannerFilterSchema, type ScannerFilterInput } from '@trader-king/contracts';
import { AuthGuard, ZodValidationPipe } from '../../common/auth.guard';
import { AiScannerService } from './ai-scanner.service';

@Controller('ai')
@UseGuards(AuthGuard)
export class AiScannerController {
  constructor(private readonly service: AiScannerService) {}

  @Get('scanner')
  scan(
    @Query('decision') decision?: string,
    @Query('universe') universe?: string,
    @Query('minScore') minScore?: string,
  ) {
    return this.service.scan({
      ...(decision && decision !== 'ALL' ? { decisions: [decision as 'TRADE' | 'WAIT' | 'NO_TRADE'] } : {}),
      ...(universe && universe !== 'ALL' ? { universes: [universe as 'NSE' | 'BSE' | 'MCX' | 'GLOBAL'] } : {}),
      ...(minScore ? { minScore: Number(minScore) } : {}),
    });
  }

  @Put('scanner/config')
  updateConfig(@Body(new ZodValidationPipe(scannerFilterSchema)) body: ScannerFilterInput) {
    return this.service.updateConfig(body);
  }

  @Get('opportunities')
  async opportunities() {
    const res = await this.service.scan();
    return { items: res.items, meta: res.meta, summary: res.summary };
  }

  @Get('opportunities/:id')
  opportunity(@Param('id') id: string) {
    return this.service.getOpportunity(id);
  }

  @Get('analysis/:symbol')
  analysis(@Param('symbol') symbol: string) {
    return this.service.getStockAnalysis(symbol);
  }
}
