import { Body, Controller, Delete, Get, Param, Patch, Put, UseGuards } from '@nestjs/common';
import {
  updateProfileSchema,
  updateRiskPreferencesSchema,
  type DataPermissionSettings,
  type UpdateProfileInput,
  type UpdateRiskPreferencesInput,
} from '@trader-king/contracts';
import {
  AuthGuard,
  AuthenticatedPrincipal,
  CurrentUser,
  ZodValidationPipe,
} from '../../common/auth.guard';
import { SettingsService } from './settings.service';

@Controller('settings')
@UseGuards(AuthGuard)
export class SettingsController {
  constructor(private readonly service: SettingsService) {}

  @Get('profile')
  getProfile(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.getProfile(user.userId);
  }

  @Put('profile')
  updateProfile(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(new ZodValidationPipe(updateProfileSchema)) body: UpdateProfileInput,
  ) {
    return this.service.updateProfile(user.userId, body);
  }

  @Get('brokers')
  listBrokers(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.listBrokers(user.userId);
  }

  @Patch('brokers/:id')
  toggleBroker(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param('id') id: string,
    @Body() body: { mode: 'READ_ONLY_SYNC' | 'DISCONNECTED' },
  ) {
    return this.service.toggleBrokerSync(user.userId, id, body.mode);
  }

  @Get('data-sources')
  listDataSources(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.listDataSources(user.userId);
  }

  @Get('risk')
  getRisk(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.getRiskPreferences(user.userId);
  }

  @Put('risk')
  updateRisk(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(new ZodValidationPipe(updateRiskPreferencesSchema)) body: UpdateRiskPreferencesInput,
  ) {
    return this.service.updateRiskPreferences(user.userId, body);
  }

  @Get('security/sessions')
  listSessions(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.listSessions(user.userId, user.sessionId);
  }

  @Delete('security/sessions/:id')
  revokeSession(@CurrentUser() user: AuthenticatedPrincipal, @Param('id') id: string) {
    return this.service.revokeSession(user.userId, id);
  }

  @Get('data-permissions')
  getDataPermissions(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.getDataPermissions(user.userId);
  }

  @Put('data-permissions')
  updateDataPermissions(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body() body: DataPermissionSettings,
  ) {
    return this.service.updateDataPermissions(user.userId, body);
  }

  @Get('export')
  exportWorkspace(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.exportWorkspace(user.userId);
  }
}
