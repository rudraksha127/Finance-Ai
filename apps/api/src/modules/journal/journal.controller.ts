import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  createJournalEntrySchema,
  type CreateJournalEntryInput,
} from '@trader-king/contracts';
import {
  AuthGuard,
  AuthenticatedPrincipal,
  CurrentUser,
  ZodValidationPipe,
} from '../../common/auth.guard';
import { JournalService } from './journal.service';

@Controller('journal')
@UseGuards(AuthGuard)
export class JournalController {
  constructor(private readonly service: JournalService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.listEntries(user.userId);
  }

  @Get('analytics')
  analytics(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.getAnalytics(user.userId);
  }

  @Get(':id')
  detail(@CurrentUser() user: AuthenticatedPrincipal, @Param('id') id: string) {
    return this.service.getEntry(user.userId, id);
  }

  @Post()
  create(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(new ZodValidationPipe(createJournalEntrySchema)) body: CreateJournalEntryInput,
  ) {
    return this.service.createEntry(user.userId, body);
  }
}
