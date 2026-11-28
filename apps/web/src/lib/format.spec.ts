import { describe, expect, it } from 'vitest';
import { formatCurrency, formatIndianVolume, formatSignedPct } from './format';

describe('format helpers', () => {
  it('formats INR with en-IN grouping', () => {
    expect(formatCurrency(1248320, 'INR', { decimals: 0 })).toBe('₹12,48,320');
  });

  it('formats signed percentages and Indian volume labels', () => {
    expect(formatSignedPct(2.94)).toBe('+2.94%');
    expect(formatSignedPct(-1.5)).toBe('-1.50%');
    expect(formatIndianVolume(74216523)).toBe('7.42 Cr');
  });
});
