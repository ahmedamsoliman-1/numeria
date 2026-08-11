import Big from 'big.js';
import { formatStandard, formatCompact, formatScientific } from './format';
import { numberToWords, SupportedLanguage } from './words';
import { getMagnitude, MagnitudeInfo } from './magnitude';

export interface NumberAnalysis {
  input: string;
  value: Big;
  normalized: string;
  formatted: string;
  compact: string;
  scientific: string;
  
  sign: 'positive' | 'negative' | 'zero';
  isInteger: boolean;
  
  digits: number;
  magnitude: MagnitudeInfo;
  
  words: Record<SupportedLanguage, string>;
  
  properties: {
    even: boolean;
    digitSum: number;
    digitalRoot: number;
    palindrome: boolean;
    binary: string;
    hex: string;
  };
}

export function analyzeNumber(input: Big | string): NumberAnalysis | null {
  let value: Big;
  try {
    value = typeof input === 'string' ? new Big(input) : input;
  } catch (e) {
    return null;
  }

  const normalized = value.toFixed();
  const absValueStr = value.abs().toFixed();
  const integerPart = absValueStr.split('.')[0];
  
  // Calculate digit sum and digital root (for integers)
  let digitSum = 0;
  if (value.mod(1).eq(0)) {
    digitSum = integerPart.split('').reduce((sum, d) => sum + parseInt(d, 10), 0);
  }
  
  const digitalRoot = digitSum === 0 ? 0 : 1 + ((digitSum - 1) % 9);

  const analysis: NumberAnalysis = {
    input: value.toString(),
    value,
    normalized,
    formatted: formatStandard(value),
    compact: formatCompact(value),
    scientific: formatScientific(value),
    
    sign: value.eq(0) ? 'zero' : value.gt(0) ? 'positive' : 'negative',
    isInteger: value.mod(1).eq(0),
    
    digits: integerPart.length,
    magnitude: getMagnitude(value),
    
    words: {
      en: numberToWords(value, 'en'),
      ar: numberToWords(value, 'ar'),
      fr: numberToWords(value, 'fr'),
      hi: numberToWords(value, 'hi'),
    },
    
    properties: {
      even: value.mod(2).eq(0),
      digitSum,
      digitalRoot,
      palindrome: integerPart === integerPart.split('').reverse().join(''),
      binary: value.mod(1).eq(0) && value.lt(Number.MAX_SAFE_INTEGER) ? BigInt(integerPart).toString(2) : 'Too large',
      hex: value.mod(1).eq(0) && value.lt(Number.MAX_SAFE_INTEGER) ? BigInt(integerPart).toString(16).toUpperCase() : 'Too large',
    }
  };

  return analysis;
}
