import Big from "./big";
import { analyzeNumberCore, analyzeNumberDeep } from "./numberEngine";
import type { MagnitudeInfo } from "./magnitude";
import type { SupportedLanguage } from "./words";

export interface NumberAnalysis {
  input: string;
  value: Big;
  normalized: string;
  formatted: string;
  compact: string;
  scientific: string;

  sign: "positive" | "negative" | "zero";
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

/**
 * Backwards-compatible facade for the original analysis shape.
 * New code should use `numberEngine.ts` directly.
 */
export function analyzeNumber(input: Big | string): NumberAnalysis | null {
  let value: Big;
  try {
    value = typeof input === "string" ? new Big(input) : input;
  } catch {
    return null;
  }

  const core = analyzeNumberCore(value);
  if (!core) return null;
  const deep = analyzeNumberDeep(core);
  const palindrome =
    deep.classifications.find((classification) => classification.id === "palindrome")?.value ??
    false;
  const even =
    deep.classifications.find((classification) => classification.id === "even")?.value ?? false;

  return {
    input: value.toString(),
    value,
    normalized: core.normalized,
    formatted: core.formatted,
    compact: core.compact,
    scientific: core.scientific.unicode,
    sign: core.sign,
    isInteger: core.isInteger,
    digits: core.digits,
    magnitude: core.magnitude,
    words: {
      en: core.words.en.text,
      ar: core.words.ar.text,
      fr: core.words.fr.text,
      hi: core.words.hi.text,
    },
    properties: {
      even,
      digitSum: deep.digitAnalytics?.sum ?? 0,
      digitalRoot: deep.digitAnalytics?.root ?? 0,
      palindrome,
      binary: deep.encoding?.binary ?? "N/A",
      hex: deep.encoding?.hexadecimal ?? "N/A",
    },
  };
}
