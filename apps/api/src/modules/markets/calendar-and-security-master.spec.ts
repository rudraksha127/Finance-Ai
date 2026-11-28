import { MarketCalendarService } from '../market-calendar/market-calendar.service';
import { SecurityMasterService } from '../security-master/security-master.service';

describe('SecurityMaster & MarketCalendar', () => {
  const sm = new SecurityMasterService();
  const cal = new MarketCalendarService();

  it('resolves canonical instruments with exchange namespace isolation and tick rounding', () => {
    const rel = sm.resolve('RELIANCE', 'NSE');
    expect(rel.canonicalId).toBe('TK-NSE-EQ-RELIANCE');
    expect(rel.lotSize).toBe(250);
    expect(sm.roundToTick('RELIANCE', 2512.43)).toBe(2512.45);

    const aapl = sm.resolve('AAPL', 'GLOBAL');
    expect(aapl.currency).toBe('USD');
  });

  it('detects NSE holiday vs open session accurately in IST', () => {
    const republicDay = cal.getExchangeStatus('NSE', new Date('2026-01-26T05:00:00.000Z'));
    expect(republicDay.isHoliday).toBe(true);
    expect(republicDay.phase).toBe('HOLIDAY');

    // 2026-11-27 05:30 UTC = 11:00 IST (Friday, regular NSE open session)
    const nseOpen = cal.getExchangeStatus('NSE', new Date('2026-11-27T05:30:00.000Z'));
    expect(nseOpen.phase).toBe('OPEN');
  });
});
