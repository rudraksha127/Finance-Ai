import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { onboardingSchema, type OnboardingInput } from '@trader-king/contracts';
import {
  AuthGuard,
  AuthenticatedPrincipal,
  CurrentUser,
  ZodValidationPipe,
} from '../../common/auth.guard';
import { PersistenceService } from '../../persistence/persistence.service';

@Controller('onboarding')
@UseGuards(AuthGuard)
export class OnboardingController {
  constructor(private readonly persistence: PersistenceService) {}

  @Get()
  async getOnboarding(@CurrentUser() user: AuthenticatedPrincipal) {
    const ws = await this.persistence.getWorkspace(user.userId);
    return ws.onboarding;
  }

  @Put()
  async saveOnboarding(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(new ZodValidationPipe(onboardingSchema)) body: OnboardingInput,
  ) {
    const ws = await this.persistence.saveWorkspace(user.userId, (draft) => {
      draft.onboarding = body;
      draft.riskPreferences.defaultCapitalInr = body.defaultCapitalInr;
      draft.riskPreferences.maxRiskPerTradePct = body.maxRiskPerTradePct;
    });

    await this.persistence.updateUser(user.userId, {
      tradingStyle: body.tradingStyle,
      riskAppetite: body.riskAppetite,
      tradingGoal: body.tradingGoal,
      defaultExchange: body.markets[0] ?? 'NSE',
      onboardingCompleted: body.completed,
    });

    return ws.onboarding;
  }
}
