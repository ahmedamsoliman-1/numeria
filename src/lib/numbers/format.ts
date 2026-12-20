import Big from "./big";
import { log10Big } from "./log";
import { getMagnitudeByLog10 } from "./magnitude";

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  "-": "⁻",
  "+": "",
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};

export function toSuperscript(value: number | string): string {
  return String(value)
    .split("")
    .map((char) => SUPERSCRIPT_DIGITS[char] ?? char)
    .join("");
}

export function groupThousands(integer: string, separator = ","): string {
  const sign = integer.startsWith("-") ? "-" : "";
  const digits = sign ? integer.slice(1) : integer;
  return `${sign}${digits.replace(/\B(?=(\d{3})+(?!\d))/g, separator)}`;
}

export function groupIndian(integer: string): string {
  const sign = integer.startsWith("-") ? "-" : "";
  const digits = sign ? integer.slice(1) : integer;
  if (digits.length <= 3) return `${sign}${digits}`;

  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3);
  return `${sign}${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${lastThree}`;
}

function trimFraction(fraction: string): string {
  return fraction.replace(/0+$/, "");
}

export function formatDecimal(value: Big, fractionDigits = 2): string {
  const fixed = value.toFixed(fractionDigits);
  const [integer, fraction] = fixed.split(".");
  const trimmed = fraction ? trimFraction(fraction) : "";
  const grouped = groupThousands(integer);
  return trimmed ? `${grouped}.${trimmed}` : grouped;
}

export function formatStandard(value: Big): string {
  const fixed = value.toFixed();
  if (fixed.includes("e") || fixed.includes("E")) {
    return formatScientific(value).unicode;
  }
  const [integer, fraction] = fixed.split(".");
  const grouped = groupThousands(integer);
  return fraction ? `${grouped}.${fraction}` : grouped;
}

/**
 * Human-scale compact notation that never routes astronomical values through
 * a JavaScript float.
 */
export function formatCompact(value: Big): string {
  if (value.eq(0)) return "0";

  const log10 = log10Big(value);
  if (log10 === null) return "0";

  // Values below 1 read best as plain decimals, or as scientific
  // notation once the decimal point gets unwieldy.
  if (log10 < 3) {
    if (log10 <= -3) {
      return formatScientific(value, 2).unicode;
    }
    return formatDecimal(value, 2);
  }

  const absoluteLog = Math.abs(log10);
  if (absoluteLog >= 100) {
    if (absoluteLog === 100) {
      const coefficient = formatDecimal(value.div(new Big("1e100")), 2);
      return `${coefficient} googol`;
    }
    return formatScientific(value, 3).unicode;
  }

  const group = Math.floor(log10 / 3) * 3;
  const divisor = new Big(`1e${group}`);
  const coefficient = formatDecimal(value.div(divisor), 2);
  const magnitude = getMagnitudeByLog10(absoluteLog);

  if (magnitude.power === 0) return coefficient;
  if (magnitude.power === 100) return `${coefficient} googol`;
  return `${coefficient}${magnitude.abbreviation}`;
}

export interface ScientificParts {
  coefficient: string;
  exponent: number;
  /** Plain text with a multiplication sign and Unicode superscript. */
  unicode: string;
  /** ASCII-friendly version for copy actions. */
  text: string;
}

export function formatScientific(value: Big, significantDigits = 7): ScientificParts {
  if (value.eq(0)) {
    return { coefficient: "0", exponent: 0, unicode: "0", text: "0" };
  }

  const exponential = value.toExponential(Math.max(0, significantDigits - 1));
  const [rawMantissa, rawExponent] = exponential.split("e");
  const [mantissaInteger, mantissaFraction] = rawMantissa.split(".");
  const fraction = mantissaFraction ? trimFraction(mantissaFraction) : "";
  const coefficient = fraction ? `${mantissaInteger}.${fraction}` : mantissaInteger;
  const exponent = Number(rawExponent);

  return {
    coefficient,
    exponent,
    unicode: `${coefficient} × 10${toSuperscript(exponent)}`,
    text: `${coefficient} × 10^${exponent}`,
  };
}

export function formatEngineering(value: Big, significantDigits = 6): string {
  if (value.eq(0)) return "0";
  const log10 = log10Big(value);
  if (log10 === null) return "0";
  const exponent = Math.floor(log10 / 3) * 3;
  const coefficient = value.div(new Big(`1e${exponent}`));
  return `${formatWithSignificantDigits(coefficient, significantDigits)} × 10${toSuperscript(exponent)}`;
}

/** Renders a value with a fixed number of significant digits and Unicode exponent. */
export function formatWithSignificantDigits(value: Big, significantDigits = 4): string {
  if (value.eq(0)) return "0";

  const absolute = value.abs();
  const log10 = log10Big(absolute);
  if (log10 === null) return "0";

  if (Math.abs(log10) < 6 && Math.abs(log10) >= -3) {
    const decimalPlaces = Math.max(0, significantDigits - 1 - Math.floor(log10));
    return formatDecimal(value, Math.min(decimalPlaces, 12));
  }

  return formatScientific(value, significantDigits).unicode;
}

/** Formats a ratio such as 0.32×, 1,204×, or 1 / 1.7M. */
export function formatRatio(ratio: Big): string {
  if (ratio.eq(0)) return "0×";
  const absolute = ratio.abs();
  const log10 = log10Big(absolute);

  if (log10 !== null && log10 < -2) {
    const inverse = new Big(1).div(absolute);
    return `1 / ${formatCompact(inverse)}`;
  }

  if (log10 !== null && log10 >= 6) {
    return `${formatCompact(absolute)}×`;
  }

  return `${formatWithSignificantDigits(absolute, 3)}×`;
}

export function formatPercent(ratio: Big, significantDigits = 3): string {
  return `${formatWithSignificantDigits(ratio.times(100), significantDigits)}%`;
}

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

export function toNativeDigits(text: string, locale: "en" | "ar" | "fr" | "hi"): string {
  if (locale === "ar") {
    return text
      .replace(/[0-9]/g, (digit) => ARABIC_DIGITS[Number(digit)])
      .replace(/,/g, "٬")
      .replace(/\./g, "٫");
  }
  if (locale === "hi") {
    return text.replace(/[0-9]/g, (digit) => DEVANAGARI_DIGITS[Number(digit)]);
  }
  if (locale === "fr") {
    return text.replace(/,/g, "\u202f").replace(/\./g, ",");
  }
  return text;
}

/**
 * Locale-aware display of an exact decimal value.
 * Uses Western grouping for EN/AR/FR and Indian grouping for HI.
 */
export function formatLocalized(
  value: Big,
  locale: "en" | "ar" | "fr" | "hi",
): string {
  const fixed = value.toFixed();
  if (fixed.includes("e") || fixed.includes("E")) {
    return toNativeDigits(formatScientific(value).unicode, locale);
  }

  const negative = fixed.startsWith("-");
  const unsigned = negative ? fixed.slice(1) : fixed;
  const [integer, fraction] = unsigned.split(".");

  const grouped =
    locale === "hi"
      ? groupIndian(integer)
      : groupThousands(integer, locale === "fr" ? "\u202f" : ",");

  let output = grouped;
  if (fraction) {
    output += locale === "ar" ? `٫${fraction}` : locale === "fr" ? `,${fraction}` : `.${fraction}`;
  }

  output = toNativeDigits(output, locale);
  return negative ? `-${output}` : output;
}
