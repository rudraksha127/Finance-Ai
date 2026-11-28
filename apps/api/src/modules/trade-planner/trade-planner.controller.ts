import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import {
  calculateRiskSchema,
  createTradePlanSchema,
  type CalculateRiskInput,
  type CreateTradePlanInput,
  type TradePlanRecord,
} from '@trader-king/contracts';
import {
  AuthGuard,
  AuthenticatedPrincipal,
  CurrentUser,
  ZodValidationPipe,
} from '../../common/auth.guard';
import { TradePlannerService } from './trade-planner.service';

@Controller('trade-planner')
@UseGuards(AuthGuard)
export class TradePlannerController {
  constructor(private readonly service: TradePlannerService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.listPlans(user.userId);
  }

  @Post('calculate-risk')
  calculateRisk(@Body(new ZodValidationPipe(calculateRiskSchema)) body: CalculateRiskInput) {
    return this.service.calculateRisk(body);
  }

  @Post()
  createPlan(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(new ZodValidationPipe(createTradePlanSchema)) body: CreateTradePlanInput,
  ) {
    return this.service.createPlan(user.userId, body);
  }

  @Patch(':id/status')
  updateStatus(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param('id') id: string,
    @Body() body: { status: TradePlanRecord['status'] },
  ) {
    return this.service.updatePlanStatus(user.userId, id, body.status);
  }
}
