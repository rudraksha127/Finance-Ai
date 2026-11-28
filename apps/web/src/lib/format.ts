export function formatCurrency(
  value: number,
  currency: 'INR' | 'USD' = 'INR',
  options?: { decimals?: number; signed?: boolean },
): string {
  const decimals = options?.decimals ?? 2;
  const abs = Math.abs(value);
  const formatted = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(abs);
  const symbol = currency === 'INR' ? '₹' : '$';
  if (value < 0) return `-${symbol}${formatted}`;
  if (options?.signed && value > 0) return `+${symbol}${formatted}`;
  return `${symbol}${formatted}`;
}

export function formatNumber(
  value: number,
  currency: 'INR' | 'USD' = 'INR',
  decimals = 2,
): string {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatSignedPct(value: number, decimals = 2): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

export function formatSignedChange(value: number, decimals = 2): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}`;
}

export function formatIndianVolume(volume: number): string {
  if (volume >= 1e7) return `${(volume / 1e7).toFixed(2)} Cr`;
  if (volume >= 1e5) return `${(volume / 1e5).toFixed(2)} L`;
  return new Intl.NumberFormat('en-IN').format(volume);
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.round(diffMs / 60_000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return `${days}d ago`;
}
