import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import {
  AuthGuard,
  AuthenticatedPrincipal,
  CurrentUser,
  ZodValidationPipe,
} from '../../common/auth.guard';
import { PortfolioService } from './portfolio.service';

const recordPositionSchema = z.object({
  symbol: z.string().trim().min(1).max(20).toUpperCase(),
  side: z.enum(['LONG', 'SHORT']).default('LONG'),
  quantity: z.number().int().positive(),
  avgEntryPrice: z.number().positive(),
  stopLoss: z.number().positive(),
  targetPrice: z.number().positive(),
});

@Controller('portfolio')
@UseGuards(AuthGuard)
export class PortfolioController {
  constructor(private readonly service: PortfolioService) {}

  @Get()
  overview(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.getOverview(user.userId);
  }

  @Get('positions')
  async positions(@CurrentUser() user: AuthenticatedPrincipal) {
    const data = await this.service.getOverview(user.userId);
    return data.positions;
  }

  @Post('positions')
  recordPosition(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(new ZodValidationPipe(recordPositionSchema)) body: z.infer<typeof recordPositionSchema>,
  ) {
    return this.service.recordManualPosition(user.userId, body);
  }

  @Get('positions/:id')
  position(@CurrentUser() user: AuthenticatedPrincipal, @Param('id') id: string) {
    return this.service.getPositionById(user.userId, id);
  }

  @Get('holdings')
  async holdings(@CurrentUser() user: AuthenticatedPrincipal) {
    const data = await this.service.getOverview(user.userId);
    return data.holdings;
  }

  @Get('orders')
  async orders(@CurrentUser() user: AuthenticatedPrincipal) {
    const data = await this.service.getOverview(user.userId);
    return data.recentOrders;
  }

  @Get('risk-events')
  async riskEvents(@CurrentUser() user: AuthenticatedPrincipal) {
    const data = await this.service.getOverview(user.userId);
    return data.riskEvents;
  }
}
