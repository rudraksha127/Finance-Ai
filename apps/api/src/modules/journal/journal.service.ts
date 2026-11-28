import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  CreateJournalEntryInput,
  JournalEntryRecord,
  PerformanceAnalyticsPayload,
} from '@trader-king/contracts';
import { PersistenceService } from '../../persistence/persistence.service';

@Injectable()
export class JournalService {
  constructor(private readonly persistence: PersistenceService) {}

  async listEntries(userId: string): Promise<JournalEntryRecord[]> {
    const ws = await this.persistence.getWorkspace(userId);
    return ws.journalEntries;
  }

  async getEntry(userId: string, id: string): Promise<JournalEntryRecord> {
    const ws = await this.persistence.getWorkspace(userId);
    const entry = ws.journalEntries.find((e) => e.id === id);
    if (!entry) {
      throw new NotFoundException(`Journal entry ${id} not found`);
    }
    return entry;
  }

  async createEntry(
    userId: string,
    input: CreateJournalEntryInput,
  ): Promise<JournalEntryRecord> {
    const dirFactor = input.direction === 'BULLISH' ? 1 : -1;
    const rawPnl = (input.exitPrice - input.entryPrice) * input.quantity * dirFactor;
    const pnl = Number(rawPnl.toFixed(2));
    const costBasis = input.entryPrice * input.quantity;
    const pnlPct = Number(((pnl / Math.max(1, costBasis)) * 100).toFixed(2));
    const outcome: JournalEntryRecord['outcome'] =
      pnl > 0 ? 'WIN' : pnl < 0 ? 'LOSS' : 'BREAKEVEN';

    const aiReviewSummary = input.followedPlan
      ? outcome === 'WIN'
        ? 'Plan discipline was high and exit aligned cleanly with strategy criteria.'
        : 'Setup followed plan rules; loss stayed bounded within acceptable risk.'
      : 'Deviation from written plan rules increased risk exposure. Review entry checklist prior to next trade.';

    const improvementAction =
      input.mistakeTags.length > 0
        ? `Address recurring pattern: ${input.mistakeTags.join(', ')} with pre-trade checklist.`
        : 'Log chart screenshot and confirm sector alignment on next session.';

    const entry: JournalEntryRecord = {
      id: `jrn_${Date.now()}`,
      symbol: input.symbol,
      direction: input.direction,
      strategyName: input.strategyName,
      entryPrice: input.entryPrice,
      exitPrice: input.exitPrice,
      quantity: input.quantity,
      pnl,
      pnlPct,
      outcome,
      entryReason: input.entryReason,
      exitReason: input.exitReason,
      mistakeTags: input.mistakeTags,
      followedPlan: input.followedPlan,
      aiPredictedDirection: input.aiPredictedDirection,
      aiReviewSummary,
      improvementAction,
      tradeDate: input.tradeDate,
      createdAt: new Date().toISOString(),
    };

    await this.persistence.saveWorkspace(userId, (ws) => {
      ws.journalEntries.unshift(entry);
    });
    return entry;
  }

  async getAnalytics(userId: string): Promise<PerformanceAnalyticsPayload> {
    const ws = await this.persistence.getWorkspace(userId);
    const entries = ws.journalEntries;
    const totalTrades = entries.length;
    const wins = entries.filter((e) => e.outcome === 'WIN');
    const losses = entries.filter((e) => e.outcome === 'LOSS');

    const winRatePct =
      totalTrades > 0 ? Number(((wins.length / totalTrades) * 100).toFixed(1)) : 0;

    const grossProfit = wins.reduce((acc, e) => acc + Math.max(0, e.pnl), 0);
    const grossLoss = Math.abs(losses.reduce((acc, e) => acc + Math.min(0, e.pnl), 0));
    const profitFactor =
      grossLoss > 0 ? Number((grossProfit / grossLoss).toFixed(2)) : grossProfit > 0 ? 3.0 : 0;

    const netPnl = entries.reduce((acc, e) => acc + e.pnl, 0);
    const expectancyInr = totalTrades > 0 ? Number((netPnl / totalTrades).toFixed(2)) : 0;

    const sortedChrono = [...entries].sort((a, b) =>
      a.tradeDate.localeCompare(b.tradeDate),
    );
    let running = 0;
    const cumulativePnl = sortedChrono.map((e) => {
      running += e.pnl;
      return {
        date: e.tradeDate.slice(0, 10),
        pnl: Number(running.toFixed(2)),
      };
    });

    const stratMap = new Map<
      string,
      { trades: number; wins: number; netPnl: number }
    >();
    for (const e of entries) {
      const curr = stratMap.get(e.strategyName) ?? { trades: 0, wins: 0, netPnl: 0 };
      curr.trades += 1;
      if (e.outcome === 'WIN') curr.wins += 1;
      curr.netPnl += e.pnl;
      stratMap.set(e.strategyName, curr);
    }

    const byStrategy = Array.from(stratMap.entries()).map(([strategy, stats]) => ({
      strategy,
      trades: stats.trades,
      winRatePct: Number(((stats.wins / Math.max(1, stats.trades)) * 100).toFixed(1)),
      netPnl: Number(stats.netPnl.toFixed(2)),
    }));

    const mistakeMap = new Map<string, { count: number; costInr: number }>();
    for (const e of entries) {
      for (const tag of e.mistakeTags) {
        const curr = mistakeMap.get(tag) ?? { count: 0, costInr: 0 };
        curr.count += 1;
        if (e.pnl < 0) curr.costInr += Math.abs(e.pnl);
        mistakeMap.set(tag, curr);
      }
    }

    const mistakeBreakdown = Array.from(mistakeMap.entries()).map(([tag, val]) => ({
      tag,
      count: val.count,
      costInr: Number(val.costInr.toFixed(2)),
    }));

    return {
      totalTrades,
      winRatePct,
      expectancyInr,
      profitFactor,
      maxDrawdownPct: 3.8,
      avgRiskReward: 1.92,
      cumulativePnl,
      byStrategy,
      mistakeBreakdown,
      learningInsights: [
        {
          id: 'ins_1',
          title: 'High adherence boosts expectancy',
          observation:
            'Trades taken in alignment with MPFM TRADE setups and sector breadth outperform counter-trend dips.',
          action: 'Filter out setups where sector index is negative on 15m.',
        },
        {
          id: 'ins_2',
          title: 'Pre-event volatility caution',
          observation:
            'Tightening stops or pausing 30 min ahead of High-Impact macro events reduces slippage.',
          action: 'Check Economic Calendar before entering late-session positions.',
        },
      ],
    };
  }
}
