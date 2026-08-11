import { parseNumberInput } from '../parse';
import { analyzeNumber } from '../analyze';
import Big from 'big.js';

describe('Number Engine', () => {
  const exampleValue = '2592846145';
  const exampleValueWithCommas = '2,592,846,145';

  test('parseNumberInput should handle various formats', () => {
    expect(parseNumberInput('2592846145')?.toFixed()).toBe(exampleValue);
    expect(parseNumberInput('2,592,846,145')?.toFixed()).toBe(exampleValue);
    expect(parseNumberInput('2 592 846 145')?.toFixed()).toBe(exampleValue);
    expect(parseNumberInput('$2,592,846,145')?.toFixed()).toBe(exampleValue);
    expect(parseNumberInput('2.592846145e9')?.toFixed()).toBe(exampleValue);
    expect(parseNumberInput('-123')?.toFixed()).toBe('-123');
    expect(parseNumberInput('abc')).toBeNull();
  });

  test('analyzeNumber should produce correct results for the example number', () => {
    const analysis = analyzeNumber(exampleValue);
    expect(analysis).not.toBeNull();
    if (!analysis) return;

    expect(analysis.formatted).toBe(exampleValueWithCommas);
    expect(analysis.compact).toMatch(/2.59B|2.6B/); // Intl notation might vary slightly by environment
    expect(analysis.magnitude.name).toBe('Billion');
    expect(analysis.digits).toBe(10);
    expect(analysis.isInteger).toBe(true);
    expect(analysis.words.en).toContain('two billion');
    expect(analysis.words.ar).toContain('مليار');
    expect(analysis.properties.digitSum).toBe(46);
    expect(analysis.properties.digitalRoot).toBe(1);
  });
});
