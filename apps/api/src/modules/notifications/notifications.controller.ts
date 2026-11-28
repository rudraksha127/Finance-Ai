import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  createAlertRuleSchema,
  notificationPreferencesSchema,
  type CreateAlertRuleInput,
  type NotificationPreferences,
} from '@trader-king/contracts';
import {
  AuthGuard,
  AuthenticatedPrincipal,
  CurrentUser,
  ZodValidationPipe,
} from '../../common/auth.guard';
import { NotificationsService } from './notifications.service';

@Controller()
@UseGuards(AuthGuard)
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get('notifications')
  list(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Query('category') category?: string,
    @Query('unreadOnly') unreadOnly?: string,
  ) {
    return this.service.listNotifications(user.userId, {
      category,
      unreadOnly: unreadOnly === 'true',
    });
  }

  @Patch('notifications/read-all')
  markAllRead(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.markAllRead(user.userId);
  }

  @Patch('notifications/:id')
  markRead(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param('id') id: string,
    @Body() body: { read?: boolean },
  ) {
    return this.service.markRead(user.userId, id, body.read ?? true);
  }

  @Delete('notifications/:id')
  dismiss(@CurrentUser() user: AuthenticatedPrincipal, @Param('id') id: string) {
    return this.service.dismissNotification(user.userId, id);
  }

  @Post('notifications/test')
  triggerTest(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.createNotification(user.userId, {
      category: 'OPPORTUNITY',
      title: 'Test Signal Alert: RELIANCE',
      message: 'Real-time WebSocket notification delivery verified.',
      symbol: 'RELIANCE',
      actionHref: '/ai/opportunities/opp_reliance_01',
      severity: 'POSITIVE',
    });
  }

  @Get('alerts')
  listAlerts(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.listAlerts(user.userId);
  }

  @Post('alerts')
  createAlert(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(new ZodValidationPipe(createAlertRuleSchema)) body: CreateAlertRuleInput,
  ) {
    return this.service.createAlert(user.userId, body);
  }

  @Patch('alerts/:id')
  toggleAlert(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param('id') id: string,
    @Body() body: { active?: boolean },
  ) {
    return this.service.toggleAlert(user.userId, id, body.active ?? true);
  }

  @Delete('alerts/:id')
  deleteAlert(@CurrentUser() user: AuthenticatedPrincipal, @Param('id') id: string) {
    return this.service.deleteAlert(user.userId, id);
  }

  @Get('settings/notifications')
  getPreferences(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.getPreferences(user.userId);
  }

  @Put('settings/notifications')
  updatePreferences(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(new ZodValidationPipe(notificationPreferencesSchema)) body: NotificationPreferences,
  ) {
    return this.service.updatePreferences(user.userId, body);
  }
}
