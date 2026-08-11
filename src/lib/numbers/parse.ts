import Big from 'big.js';

/**
 * Parses a string input into a Big instance.
 * Handles:
 * - 2592846145
 * - 2,592,846,145
 * - 2 592 846 145
 * - 2.59e9
 * - $2,500,000 (removes non-numeric prefixes except minus sign)
 */
export function parseNumberInput(input: string): Big | null {
  if (!input || typeof input !== 'string') return null;

  // Remove commas, spaces, and currency symbols (except leading minus)
  // Keep digits, decimal point, and 'e' for scientific notation
  const cleaned = input
    .trim()
    .replace(/,/g, '')
    .replace(/\s/g, '')
    .replace(/[^\d.eE-]/g, (match, offset) => {
      // Only allow minus sign at the start
      if (match === '-' && offset === 0) return '-';
      return '';
    });

  try {
    if (cleaned === '' || cleaned === '-' || cleaned === '.') return null;
    return new Big(cleaned);
  } catch (e) {
    return null;
  }
}
