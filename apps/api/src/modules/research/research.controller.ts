import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  createStrategySchema,
  runBacktestSchema,
  type CreateStrategyInput,
  type RunBacktestInput,
} from '@trader-king/contracts';
import {
  AuthGuard,
  AuthenticatedPrincipal,
  CurrentUser,
  ZodValidationPipe,
} from '../../common/auth.guard';
import { ResearchService } from './research.service';

@Controller('research')
@UseGuards(AuthGuard)
export class ResearchController {
  constructor(private readonly service: ResearchService) {}

  @Get('strategies')
  listStrategies(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.listStrategies(user.userId);
  }

  @Get('strategies/:id')
  getStrategy(@CurrentUser() user: AuthenticatedPrincipal, @Param('id') id: string) {
    return this.service.getStrategy(user.userId, id);
  }

  @Post('strategies')
  createStrategy(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(new ZodValidationPipe(createStrategySchema)) body: CreateStrategyInput,
  ) {
    return this.service.createStrategy(user.userId, body);
  }

  @Get('backtests')
  listBacktests(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.listBacktests(user.userId);
  }

  @Post('backtests/run')
  runBacktest(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(new ZodValidationPipe(runBacktestSchema)) body: RunBacktestInput,
  ) {
    return this.service.runBacktest(user.userId, body);
  }

  @Get('philosophies')
  getPhilosophies() {
    return this.service.getPhilosophies();
  }
}
