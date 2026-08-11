import Big from 'big.js';

export function formatStandard(value: Big): string {
  const parts = value.toFixed().split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join('.');
}

export function formatCompact(value: Big, locale: string = 'en-US'): string {
  const num = parseFloat(value.toString());
  
  // Use Intl.NumberFormat for compact notation if the value is within safe JS number range
  // and we don't need extreme precision for the "compact" view.
  // Note: For extremely large numbers (> 10^15), JS number might lose precision,
  // but for "compact" (e.g., "1.2 Quadrillion"), it's usually acceptable.
  
  try {
    return new Intl.NumberFormat(locale, {
      notation: 'compact',
      compactDisplay: 'short',
      maximumFractionDigits: 2,
    }).format(num);
  } catch (e) {
    // Fallback for extremely large numbers or unsupported locales
    return value.toExponential(2);
  }
}

export function formatScientific(value: Big): string {
  return value.toExponential();
}
