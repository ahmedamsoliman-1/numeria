import Big from "./big";
import * as n2words from "n2words";

export type SupportedLanguage = "en" | "ar" | "fr" | "hi";

/**
 * Maximum integer digit count each language dictionary in `n2words` can spell
 * without producing broken scale words. Values beyond this fall back to the
 * scientific reading.
 */
const MAX_INTEGER_DIGITS: Record<SupportedLanguage, number> = {
  en: 30,
  ar: 24,
  fr: 30,
  hi: 19,
};

const MAX_FRACTION_DIGITS = 12;

const GOOGOL = "1e100";

const SPECIAL_WORDS: Record<SupportedLanguage, string> = {
  en: "one googol",
  ar: "غوغول واحد",
  fr: "un googol",
  hi: "एक गूगोल",
};

export interface WordsResult {
  text: string;
  supported: boolean;
  reason?: "range" | "error";
}

function spellWithLibrary(value: string, lang: SupportedLanguage): string {
  switch (lang) {
    case "en":
      return n2words.en(value);
    case "ar":
      return n2words.ar(value);
    case "fr":
      return n2words.fr(value);
    case "hi":
      return n2words.hi(value);
    default:
      return n2words.en(value);
  }
}

/**
 * Number to words in the four supported languages, with a graceful
 * "beyond the dictionary" result for values the language pack cannot spell.
 */
export function numberToWordsSafe(value: Big, lang: SupportedLanguage): WordsResult {
  try {
    const fixed = value.toFixed();

    if (fixed.replace(/^[+-]/, "") === new Big(GOOGOL).toFixed() && !fixed.startsWith("-")) {
      return { text: SPECIAL_WORDS[lang], supported: true };
    }

    const integerPart = fixed.split(".")[0] ?? "0";
    const unsignedInteger = integerPart.replace(/^[+-]/, "").replace(/^0+(?=\d)/, "");
    const integerDigits = unsignedInteger.length;

    let toSpell = fixed;
    const dotIndex = fixed.indexOf(".");
    if (dotIndex >= 0 && fixed.length - dotIndex - 1 > MAX_FRACTION_DIGITS) {
      toSpell = value.toFixed(MAX_FRACTION_DIGITS);
    }

    if (integerDigits > MAX_INTEGER_DIGITS[lang]) {
      return { text: "", supported: false, reason: "range" };
    }

    const spoken = spellWithLibrary(toSpell, lang);
    if (!spoken || /undefined|NaN/.test(spoken)) {
      return { text: "", supported: false, reason: "error" };
    }

    return { text: spoken, supported: true };
  } catch {
    return { text: "", supported: false, reason: "error" };
  }
}

/** Backwards-compatible wrapper used by the original analysis pipeline. */
export function numberToWords(value: Big, lang: SupportedLanguage = "en"): string {
  const result = numberToWordsSafe(value, lang);
  return result.supported ? result.text : "";
}
