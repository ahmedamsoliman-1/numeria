import * as n2words from 'n2words';
import Big from 'big.js';

export type SupportedLanguage = 'en' | 'ar' | 'fr' | 'hi';

/**
 * Converts a number to words in various languages.
 */
export function numberToWords(value: Big, lang: SupportedLanguage = 'en'): string {
  try {
    const valStr = value.toFixed(0); 
    
    // Use named exports for each language
    switch (lang) {
      case 'en': return n2words.en(valStr);
      case 'ar': return n2words.ar(valStr);
      case 'fr': return n2words.fr(valStr);
      case 'hi': return n2words.hi(valStr);
      default: return n2words.en(valStr);
    }
  } catch (e) {
    console.error(`Error converting number to words in ${lang}:`, e);
    return '';
  }
}
