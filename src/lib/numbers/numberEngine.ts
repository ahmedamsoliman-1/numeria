import Big from "./big";
import { getMagnitude, getMagnitudeByLog10, MagnitudeInfo } from "./magnitude";
import { log10Big } from "./log";
import {
  formatCompact,
  formatEngineering,
  formatLocalized,
  formatScientific,
  formatStandard,
  ScientificParts,
} from "./format";
import {
  numberToWordsSafe,
  SupportedLanguage,
  WordsResult,
} from "./words";
import { parseNumberInput, toBigInt } from "./parse";
import {
  FactorizationResult,
  factorizeInteger,
  isPrime,
} from "./prime";
import { analyzeDigits, classifyInteger, Classification, DigitAnalytics } from "./properties";
import { encodeInteger, IntegerEncoding, timestampPreview, TimestampInfo } from "./encoding";
import { getRelativisticReport, PerspectiveGroup } from "./relativistic";
import { getTrivia, TriviaItem } from "./trivia";
import type { Locale } from "@/lib/i18n/dictionary";

export interface CoreAnalysis {
  /** Exact normalized decimal string, e.g. "2592846145". */
  normalized: string;
  formatted: string;
  compact: string;
  scientific: ScientificParts;
  engineering: string;
  sign: "positive" | "negative" | "zero";
  isInteger: boolean;
  isZero: boolean;
  digits: number;
  fractionDigits: number;
  log10: number | null;
  scaleExponent: number | null;
  magnitude: MagnitudeInfo;
  words: Record<SupportedLanguage, WordsResult>;
  /** Absolute integer string when the value is an integer. */
  integerString: string | null;
  /** Localized exact representations, precomputed for the language deck. */
  localized: Record<SupportedLanguage, string>;
}

export type PrimalityLabel =
  | "prime"
  | "composite"
  | "probable-prime"
  | "unit"
  | "zero"
  | "not-integer";

export interface PrimalityStatus {
  label: PrimalityLabel;
  deterministic: boolean;
}

export interface DeepAnalysis {
  primality: PrimalityStatus | null;
  factorization: FactorizationResult | null;
  classifications: Classification[];
  digitAnalytics: DigitAnalytics | null;
  encoding: IntegerEncoding | null;
  timestamp: TimestampInfo;
  relativistic: PerspectiveGroup[];
  trivia: TriviaItem[];
}

export interface NumberModel {
  core: CoreAnalysis;
  deep: DeepAnalysis;
}

function toValue(input: Big | string): Big | null {
  if (typeof input !== "string") return input;
  return parseNumberInput(input);
}

export function analyzeNumberCore(input: Big | string): CoreAnalysis | null {
  const value = toValue(input);
  if (!value) return null;

  const normalized = value.toFixed();
  if (normalized.length > 500) return null;

  const isInteger = value.mod(1).eq(0);
  const isZero = value.eq(0);
  const fixed = value.toFixed();
  const unsigned = fixed.replace(/^[+-]/, "");
  const [integerPart, fractionPart = ""] = unsigned.split(".");
  const log10 = log10Big(value);
  const scaleExponent = log10 === null ? null : Math.floor(log10);

  return {
    normalized,
    formatted: formatStandard(value),
    compact: formatCompact(value),
    scientific: formatScientific(value),
    engineering: formatEngineering(value),
    sign: isZero ? "zero" : value.gt(0) ? "positive" : "negative",
    isInteger,
    isZero,
    digits: integerPart.length,
    fractionDigits: fractionPart.length,
    log10,
    scaleExponent,
    magnitude: getMagnitude(value),
    words: {
      en: numberToWordsSafe(value, "en"),
      ar: numberToWordsSafe(value, "ar"),
      fr: numberToWordsSafe(value, "fr"),
      hi: numberToWordsSafe(value, "hi"),
    },
    integerString: isInteger
      ? unsigned.replace(/^0+(?=\d)/, "")
      : null,
    localized: {
      en: formatLocalized(value, "en"),
      ar: formatLocalized(value, "ar"),
      fr: formatLocalized(value, "fr"),
      hi: formatLocalized(value, "hi"),
    },
  };
}

export interface DeepOptions {
  locale?: Locale;
  budgetMs?: number;
  maxDigits?: number;
}

function primeStatusFor(
  integerValue: bigint | null,
  factorization: FactorizationResult | null,
): PrimalityStatus | null {
  if (integerValue === null || !factorization) return null;

  const magnitude = integerValue < 0n ? -integerValue : integerValue;
  if (magnitude === 0n) return { label: "zero", deterministic: true };
  if (magnitude === 1n) return { label: "unit", deterministic: true };

  const isSingle = factorization.factors.length === 1;
  const factor = factorization.factors[0];
  const prime =
    factorization.complete &&
    isSingle &&
    factor !== undefined &&
    factor.exponent === 1 &&
    factor.prime === magnitude.toString();

  if (prime) {
    return {
      label: factorization.deterministicPrimality ? "prime" : "probable-prime",
      deterministic: factorization.deterministicPrimality,
    };
  }

  return { label: "composite", deterministic: factorization.deterministicPrimality };
}

export function analyzeNumberDeep(
  core: CoreAnalysis,
  options: DeepOptions = {},
): DeepAnalysis {
  const locale = options.locale ?? "en";
  const value = new Big(core.normalized);
  const integerValue = core.isInteger ? toBigInt(value) : null;
  const magnitude =
    integerValue === null ? null : integerValue < 0n ? -integerValue : integerValue;

  let factorization: FactorizationResult | null = null;
  if (magnitude !== null && magnitude > 1n) {
    const digits = magnitude.toString().length;
    const budgetMs =
      options.budgetMs ?? (digits > 30 ? 36 : digits > 20 ? 48 : 64);
    const maxDigits = options.maxDigits ?? (digits > 40 ? 22 : 26);
    factorization = factorizeInteger(magnitude, { budgetMs, maxDigits });
  } else if (magnitude !== null) {
    factorization = {
      factors: [],
      complete: true,
      remaining: null,
      method: "trial-division",
      deterministicPrimality: true,
      elapsedMs: 0,
    };
  }

  const classifications =
    magnitude === null || magnitude === 0n || !factorization
      ? []
      : classifyInteger(magnitude, factorization);

  return {
    primality: primeStatusFor(integerValue, factorization),
    factorization,
    classifications,
    digitAnalytics: magnitude === null ? null : analyzeDigits(magnitude),
    encoding: integerValue === null ? null : encodeInteger(integerValue),
    timestamp: timestampPreview(value),
    relativistic: getRelativisticReport(value),
    trivia: getTrivia(value, { log10: core.log10, locale }),
  };
}

export function analyzeNumberFull(
  input: string,
  options: DeepOptions = {},
): NumberModel | null {
  const core = analyzeNumberCore(input);
  if (!core) return null;
  return {
    core,
    deep: analyzeNumberDeep(core, options),
  };
}

export function magnitudeFromLog10(log10: number | null): MagnitudeInfo {
  return getMagnitudeByLog10(log10);
}

export function isPrimeInteger(input: string): boolean {
  try {
    const bigint = toBigInt(new Big(input));
    return bigint !== null && isPrime(bigint).isPrime;
  } catch {
    return false;
  }
}
