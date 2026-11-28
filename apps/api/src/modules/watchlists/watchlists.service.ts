import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  CreateWatchlistInput,
  UpdateWatchlistInput,
  WatchlistRecord,
} from '@trader-king/contracts';
import { INSTRUMENTS_CATALOG } from '../../data/market-catalog';
import { PersistenceService } from '../../persistence/persistence.service';

@Injectable()
export class WatchlistsService {
  constructor(private readonly persistence: PersistenceService) {}

  async list(userId: string) {
    const ws = await this.persistence.getWorkspace(userId);
    const enriched = ws.watchlists.map((wl) => ({
      ...wl,
      instruments: wl.symbols
        .map((sym) => INSTRUMENTS_CATALOG.find((i) => i.symbol === sym))
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    }));
    const quotesBySymbol = Object.fromEntries(
      INSTRUMENTS_CATALOG.map((item) => [item.symbol, item]),
    );
    const usedSymbols = ws.watchlists.reduce((acc, w) => acc + w.symbols.length, 0);
    return {
      watchlists: enriched,
      catalog: INSTRUMENTS_CATALOG,
      quotesBySymbol,
      limits: {
        maxWatchlists: 20,
        maxTotalSymbols: 1000,
        usedWatchlists: ws.watchlists.length,
        usedSymbols,
      },
    };
  }

  async create(userId: string, input: CreateWatchlistInput): Promise<WatchlistRecord> {
    const now = new Date().toISOString();
    const record: WatchlistRecord = {
      id: `wl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: input.name,
      description: input.description,
      isPrimary: false,
      tags: input.tags,
      symbols: input.symbols,
      sharingMode: 'PRIVATE',
      rules: [],
      createdAt: now,
      updatedAt: now,
    };
    await this.persistence.saveWorkspace(userId, (ws) => {
      if (ws.watchlists.length >= 20) {
        throw new BadRequestException('Maximum 20 watchlists allowed per trader account.');
      }
      ws.watchlists.push(record);
    });
    return record;
  }

  async update(userId: string, id: string, input: UpdateWatchlistInput): Promise<WatchlistRecord> {
    let updated: WatchlistRecord | undefined;
    await this.persistence.saveWorkspace(userId, (ws) => {
      const target = ws.watchlists.find((w) => w.id === id);
      if (!target) return;
      if (input.name !== undefined) target.name = input.name;
      if (input.description !== undefined) target.description = input.description;
      if (input.tags !== undefined) target.tags = input.tags;
      if (input.symbols !== undefined) target.symbols = [...new Set(input.symbols)];
      if (input.sharingMode !== undefined) target.sharingMode = input.sharingMode;
      if (input.rules !== undefined) target.rules = input.rules;
      target.updatedAt = new Date().toISOString();
      updated = target;
    });
    if (!updated) throw new NotFoundException('Watchlist not found');
    return updated;
  }

  async addSymbol(userId: string, id: string, symbol: string): Promise<WatchlistRecord> {
    const clean = symbol.trim().toUpperCase();
    const exists = INSTRUMENTS_CATALOG.some((i) => i.symbol === clean);
    if (!exists) {
      throw new BadRequestException(`Instrument ${clean} is not in supported universe.`);
    }
    let updated: WatchlistRecord | undefined;
    await this.persistence.saveWorkspace(userId, (ws) => {
      const target = ws.watchlists.find((w) => w.id === id);
      if (!target) return;
      if (!target.symbols.includes(clean)) {
        target.symbols.push(clean);
        target.updatedAt = new Date().toISOString();
      }
      updated = target;
    });
    if (!updated) throw new NotFoundException('Watchlist not found');
    return updated;
  }

  async removeSymbol(userId: string, id: string, symbol: string): Promise<WatchlistRecord> {
    const clean = symbol.trim().toUpperCase();
    let updated: WatchlistRecord | undefined;
    await this.persistence.saveWorkspace(userId, (ws) => {
      const target = ws.watchlists.find((w) => w.id === id);
      if (!target) return;
      target.symbols = target.symbols.filter((s) => s !== clean);
      target.updatedAt = new Date().toISOString();
      updated = target;
    });
    if (!updated) throw new NotFoundException('Watchlist not found');
    return updated;
  }

  async remove(userId: string, id: string): Promise<{ deleted: boolean }> {
    let deleted = false;
    await this.persistence.saveWorkspace(userId, (ws) => {
      const before = ws.watchlists.length;
      ws.watchlists = ws.watchlists.filter((w) => w.id !== id);
      deleted = ws.watchlists.length < before;
    });
    if (!deleted) throw new NotFoundException('Watchlist not found');
    return { deleted: true };
  }
}
