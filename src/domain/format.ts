const numberFmt = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

const decimalFmt = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const compactFmt = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const currencyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const pluralRules = new Intl.PluralRules('en-US');

function safe(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

export function formatNumber(value: number): string {
  return numberFmt.format(Math.round(safe(value)));
}

export function formatDecimal(value: number, digits = 1): string {
  const n = safe(value);
  if (digits === 1) return decimalFmt.format(n);
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

export function formatCompact(value: number): string {
  const n = safe(value);
  if (Math.abs(n) < 1000) return formatNumber(n);
  return compactFmt.format(n);
}

export function formatRps(value: number): string {
  const n = safe(value);
  if (n === 0) return '0 req/s';
  if (n < 10) return `${formatDecimal(n, 1)} req/s`;
  if (n < 10_000) return `${formatNumber(n)} req/s`;
  return `${formatCompact(n)} req/s`;
}

export function formatRpsShort(value: number): string {
  const n = safe(value);
  if (n === 0) return '0/s';
  if (n < 10) return `${formatDecimal(n, 1)}/s`;
  if (n < 10_000) return `${formatNumber(n)}/s`;
  return `${formatCompact(n)}/s`;
}

export function formatStorageGb(gb: number): string {
  const n = Math.max(0, safe(gb));
  if (n < 1) return `${formatDecimal(n * 1024, 0)} MB`;
  if (n < 1000) return `${formatDecimal(n, n < 10 ? 2 : 1)} GB`;
  if (n < 1_000_000) return `${formatDecimal(n / 1000, n < 10_000 ? 2 : 1)} TB`;
  return `${formatDecimal(n / 1_000_000, 2)} PB`;
}

export function formatBandwidthMbps(mbps: number): string {
  const n = Math.max(0, safe(mbps));
  if (n < 1) return `${formatDecimal(n * 1000, 0)} Kbps`;
  if (n < 1000) return `${formatDecimal(n, n < 10 ? 2 : 1)} Mbps`;
  if (n < 1_000_000) return `${formatDecimal(n / 1000, 2)} Gbps`;
  return `${formatDecimal(n / 1_000_000, 2)} Tbps`;
}

export function formatLatency(ms: number): string {
  const n = Math.max(0, safe(ms));
  if (n === 0) return '0 ms';
  if (n < 10) return `${formatDecimal(n, 1)} ms`;
  if (n < 1000) return `${formatNumber(n)} ms`;
  return `${formatDecimal(n / 1000, 2)} s`;
}

export function formatPercent(value: number, digits = 1): string {
  return `${formatDecimal(safe(value), digits)}%`;
}

export function formatSlaPercent(value: number): string {
  const n = safe(value);
  if (n >= 99.995) return `${formatDecimal(n, 3)}%`;
  if (n >= 99.9) return `${formatDecimal(n, 2)}%`;
  return `${formatDecimal(n, 1)}%`;
}

export function formatCurrency(value: number): string {
  const n = Math.max(0, safe(value));
  if (n >= 1_000_000) return `$${compactFmt.format(n)}`;
  return currencyFmt.format(n);
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  const n = safe(count);
  return pluralRules.select(n) === 'one' ? singular : plural;
}

export function formatCount(count: number, singular: string, plural?: string): string {
  return `${formatNumber(count)} ${pluralize(count, singular, plural)}`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
