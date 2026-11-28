import { Injectable } from '@nestjs/common';
import type { MarketExchange } from '@trader-king/contracts';

export type ExchangeSessionPhase = 'PRE_OPEN' | 'OPEN' | 'POST_CLOSE' | 'HOLIDAY' | 'CLOSED';

export interface ExchangeCalendarStatus {
  exchange: MarketExchange;
  timezone: string;
  phase: ExchangeSessionPhase;
  isHoliday: boolean;
  holidayName?: string;
  sessionWindowLocal: string;
  nextExpiryDate: string;
  evaluatedAtUtc: string;
}

const HOLIDAYS_2026: Record<MarketExchange, Record<string, string>> = {
  NSE: {
    '2026-01-26': 'Republic Day',
    '2026-03-03': 'Holi',
    '2026-04-03': 'Good Friday',
    '2026-08-15': 'Independence Day',
    '2026-10-02': 'Mahatma Gandhi Jayanti',
    '2026-11-08': 'Diwali Laxmi Pujan (Special Muhurat window only)',
    '2026-12-25': 'Christmas',
  },
  BSE: {
    '2026-01-26': 'Republic Day',
    '2026-03-03': 'Holi',
    '2026-04-03': 'Good Friday',
    '2026-08-15': 'Independence Day',
    '2026-10-02': 'Mahatma Gandhi Jayanti',
    '2026-12-25': 'Christmas',
  },
  MCX: {
    '2026-01-26': 'Republic Day',
    '2026-08-15': 'Independence Day',
    '2026-10-02': 'Mahatma Gandhi Jayanti',
    '2026-12-25': 'Christmas',
  },
  GLOBAL: {
    '2026-01-01': 'New Year Day',
    '2026-07-03': 'Independence Day Observed',
    '2026-11-26': 'Thanksgiving Day',
    '2026-12-25': 'Christmas Day',
  },
};

/**
 * Timezone-aware Market Calendar & Trading Session manager.
 * Evaluates exchange-specific pre-open, continuous trading, holiday, and weekly/monthly
 * derivative expiry schedules without conflating global schedules.
 */
@Injectable()
export class MarketCalendarService {
  getExchangeStatus(exchange: MarketExchange, atDate = new Date()): ExchangeCalendarStatus {
    const timezone = exchange === 'GLOBAL' ? 'America/New_York' : 'Asia/Kolkata';
    const localParts = this.getLocalParts(atDate, timezone);
    const holidayName = HOLIDAYS_2026[exchange][localParts.isoDate];

    let phase: ExchangeSessionPhase = 'CLOSED';
    const mins = localParts.hour * 60 + localParts.minute;
    const isWeekend = localParts.weekday === 0 || localParts.weekday === 6;

    if (holidayName) {
      phase = 'HOLIDAY';
    } else if (!isWeekend) {
      if (exchange === 'NSE' || exchange === 'BSE') {
        if (mins >= 9 * 60 && mins < 9 * 60 + 15) phase = 'PRE_OPEN';
        else if (mins >= 9 * 60 + 15 && mins <= 15 * 60 + 30) phase = 'OPEN';
        else if (mins > 15 * 60 + 30 && mins <= 16 * 60) phase = 'POST_CLOSE';
      } else if (exchange === 'MCX') {
        if (mins >= 9 * 60 && mins <= 23 * 60 + 30) phase = 'OPEN';
      } else if (exchange === 'GLOBAL') {
        if (mins >= 4 * 60 && mins < 9 * 60 + 30) phase = 'PRE_OPEN';
        else if (mins >= 9 * 60 + 30 && mins <= 16 * 60) phase = 'OPEN';
        else if (mins > 16 * 60 && mins <= 20 * 60) phase = 'POST_CLOSE';
      }
    }

    return {
      exchange,
      timezone,
      phase,
      isHoliday: Boolean(holidayName),
      ...(holidayName ? { holidayName } : {}),
      sessionWindowLocal:
        exchange === 'MCX'
          ? '09:00 – 23:30 IST'
          : exchange === 'GLOBAL'
            ? '09:30 – 16:00 EST'
            : '09:15 – 15:30 IST',
      nextExpiryDate: this.computeNextThursdayExpiry(atDate),
      evaluatedAtUtc: atDate.toISOString(),
    };
  }

  getAllStatuses(atDate = new Date()): ExchangeCalendarStatus[] {
    return (['NSE', 'BSE', 'MCX', 'GLOBAL'] as const).map((ex) =>
      this.getExchangeStatus(ex, atDate),
    );
  }

  private computeNextThursdayExpiry(from: Date): string {
    const d = new Date(from);
    const day = d.getUTCDay();
    const diff = (4 - day + 7) % 7 || 7;
    d.setUTCDate(d.getUTCDate() + diff);
    return d.toISOString().slice(0, 10);
  }

  private getLocalParts(date: Date, timeZone: string) {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      weekday: 'short',
    });
    const parts = Object.fromEntries(
      fmt.formatToParts(date).map((p) => [p.type, p.value]),
    );
    const weekdayMap: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    return {
      isoDate: `${parts.year}-${parts.month}-${parts.day}`,
      hour: Number(parts.hour ?? 0),
      minute: Number(parts.minute ?? 0),
      weekday: weekdayMap[parts.weekday ?? 'Mon'] ?? 1,
    };
  }
}
