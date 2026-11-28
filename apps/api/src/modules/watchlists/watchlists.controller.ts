import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  createWatchlistSchema,
  updateWatchlistSchema,
  type CreateWatchlistInput,
  type UpdateWatchlistInput,
} from '@trader-king/contracts';
import {
  AuthGuard,
  AuthenticatedPrincipal,
  CurrentUser,
  ZodValidationPipe,
} from '../../common/auth.guard';
import { WatchlistsService } from './watchlists.service';

@Controller('watchlists')
@UseGuards(AuthGuard)
export class WatchlistsController {
  constructor(private readonly service: WatchlistsService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedPrincipal) {
    return this.service.list(user.userId);
  }

  @Post()
  create(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body(new ZodValidationPipe(createWatchlistSchema)) body: CreateWatchlistInput,
  ) {
    return this.service.create(user.userId, body);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateWatchlistSchema)) body: UpdateWatchlistInput,
  ) {
    return this.service.update(user.userId, id, body);
  }

  @Post(':id/symbols')
  addSymbol(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param('id') id: string,
    @Body() body: { symbol: string },
  ) {
    return this.service.addSymbol(user.userId, id, body.symbol || '');
  }

  @Delete(':id/symbols/:symbol')
  removeSymbol(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Param('id') id: string,
    @Param('symbol') symbol: string,
  ) {
    return this.service.removeSymbol(user.userId, id, symbol);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthenticatedPrincipal, @Param('id') id: string) {
    return this.service.remove(user.userId, id);
  }
}
