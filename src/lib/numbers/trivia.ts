import Big from "./big";
import { findNearestAnchors } from "./anchors";
import { formatRatio } from "./format";
import type { Locale } from "@/lib/i18n/dictionary";
import { log10Big } from "./log";

export type TriviaKind = "constant" | "history" | "curiosity" | "pattern" | "scale";

export interface TriviaItem {
  id: string;
  kind: TriviaKind;
  title: string;
  body: string;
  meta?: string;
  priority: number;
}

interface ConstantFact {
  id: string;
  name: string;
  value: string;
  prefix: string;
  body: string;
  tolerance: number;
}

const CONSTANTS: ConstantFact[] = [
  {
    id: "pi",
    name: "π",
    value: "3.141592653589793238462643383279",
    prefix: "3141592",
    body: "The ratio of a circle's circumference to its diameter — irrational, transcendental, and everywhere.",
    tolerance: 0.003,
  },
  {
    id: "e",
    name: "e",
    value: "2.718281828459045235360287471352",
    prefix: "2718281",
    body: "The base of natural logarithms, the limit of compound interest, and the shape of exponential growth.",
    tolerance: 0.003,
  },
  {
    id: "phi",
    name: "φ",
    value: "1.618033988749894848204586834365",
    prefix: "1618033",
    body: "The golden ratio: the positive root of x² = x + 1, and the slowest-converging continued fraction.",
    tolerance: 0.003,
  },
  {
    id: "sqrt2",
    name: "√2",
    value: "1.414213562373095048801688724209",
    prefix: "1414213",
    body: "The diagonal of a unit square. Legend says its irrationality was once a guarded secret.",
    tolerance: 0.003,
  },
  {
    id: "speed-light",
    name: "c",
    value: "299792458",
    prefix: "299792458",
    body: "The speed of light in vacuum, in metres per second. Since 1983 it has defined the metre exactly.",
    tolerance: 0.0001,
  },
  {
    id: "avogadro",
    name: "Nₐ",
    value: "602214076000000000000000",
    prefix: "6022140",
    body: "Avogadro's number: 6.02214076 × 10²³ particles per mole, the bridge between atoms and grams.",
    tolerance: 0.0005,
  },
];

const SPECIAL_NUMBERS: Record<
  string,
  { title: string; body: string }
> = {
  "0": {
    title: "Zero — the hinge",
    body: "Zero is the only number that is neither positive nor negative. Its formal adoption made place-value arithmetic possible.",
  },
  "1": {
    title: "One — the unit",
    body: "One is its own square, cube, factorial and reciprocal. It is neither prime nor composite.",
  },
  "42": {
    title: "The answer",
    body: "Douglas Adams chose 42 as the answer to life, the universe and everything. It is also the number of partitions of 10.",
  },
  "108": {
    title: "A sacred count",
    body: "108 appears in Hindu, Buddhist and Jain traditions, and is a Harshad number: it is divisible by the sum of its digits.",
  },
  "360": {
    title: "A circle in degrees",
    body: "360 is highly composite and divides evenly by 24 integers, which is why Babylonian astronomy bequeathed it to us.",
  },
  "365": {
    title: "A year, almost",
    body: "365 days is the ordinary civil year. The extra quarter-day is why leap years exist.",
  },
  "666": {
    title: "The number of the beast",
    body: "666 is the sum of the first 36 natural numbers — a triangular number with a very loud reputation.",
  },
  "786": {
    title: "Bismillah",
    body: "786 is a numerological abbreviation of the Basmala in some South Asian Islamic traditions.",
  },
  "1089": {
    title: "The 1089 trick",
    body: "Choose a three-digit number, reverse it, subtract, reverse again and add: the answer is always 1089 (with a few caveats).",
  },
  "1729": {
    title: "Hardy–Ramanujan",
    body: "The smallest number expressible as the sum of two positive cubes in two different ways: 1³ + 12³ = 9³ + 10³.",
  },
  "2520": {
    title: "The lcm of everything small",
    body: "2520 is the smallest number divisible by every integer from 1 to 10.",
  },
  "3435": {
    title: "A Munchausen number",
    body: "3435 = 3³ + 4⁴ + 3³ + 5⁵. Each digit is raised to its own power.",
  },
  "5040": {
    title: "Seven factorial",
    body: "5040 = 7! and is also highly composite; Plato liked it for the ideal city's population.",
  },
  "6174": {
    title: "Kaprekar's constant",
    body: "Sort the digits of any four-digit number descending and ascending, subtract, and repeat. You reach 6174 in at most seven steps.",
  },
  "142857": {
    title: "The cyclic number",
    body: "142857 is the repeating part of 1/7. Multiplying it by 2 through 6 rotates the same six digits.",
  },
  "1000000": {
    title: "One million",
    body: "A million seconds is about 11.6 days. A billion seconds is almost 32 years — the first great illusion of scale.",
  },
  "4294967296": {
    title: "The IPv4 horizon",
    body: "2³² = 4,294,967,296, the number of addresses in the original 32-bit internet.",
  },
  "18446744073709551616": {
    title: "2⁶⁴",
    body: "The upper edge of an unsigned 64-bit integer. One more and the odometer rolls over.",
  },
  "123456789": {
    title: "Sequential",
    body: "The digits climb from 1 to 9. Multiply it by 9 and you get 1,111,111,101.",
  },
};

const HISTORY: Record<number, { title: string; body: string }> = {
  1066: { title: "1066 — The Norman Conquest", body: "William of Normandy lands in England; the Bayeux Tapestry begins its story." },
  1215: { title: "1215 — Magna Carta", body: "King John seals the charter that later becomes a symbol of limited power." },
  1450: { title: "1450 — The printing press", body: "Gutenberg's movable type begins to make text cheap and repeatable." },
  1492: { title: "1492 — The Atlantic crossing", body: "Columbus reaches the Americas, linking two hemispheres." },
  1687: { title: "1687 — Newton's Principia", body: "Newton publishes the laws of motion and universal gravitation." },
  1776: { title: "1776 — Independence", body: "The United States declares independence." },
  1789: { title: "1789 — The French Revolution", body: "The Bastille falls; the modern political vocabulary changes." },
  1905: { title: "1905 — Einstein's miracle year", body: "Four papers reshape space, time, light and matter." },
  1945: { title: "1945 — The war ends", body: "World War II ends; the nuclear age begins." },
  1957: { title: "1957 — Sputnik", body: "The first artificial satellite enters orbit." },
  1969: { title: "1969 — The Moon landing", body: "Apollo 11 lands humans on the Moon; 600 million people watch." },
  1989: { title: "1989 — The web's first breath", body: "Tim Berners-Lee proposes the World Wide Web at CERN." },
  2008: { title: "2008 — Bitcoin", body: "A pseudonymous whitepaper introduces a peer-to-peer ledger." },
  2020: { title: "2020 — The pause", body: "A pandemic stops travel, empties offices and accelerates remote work." },
  2024: { title: "2024 — The present", body: "The year this engine's reference population estimate was set." },
};

function absolute(value: Big) {
  return value.abs();
}

function digitPrefixMatch(value: Big, constant: ConstantFact): boolean {
  const digits = absolute(value).toFixed().replace(".", "").replace(/^0+(?=\d)/, "");
  return digits.length >= 7 && digits.startsWith(constant.prefix);
}

function formatDifference(value: Big, constant: ConstantFact): string {
  const constantValue = new Big(constant.value);
  const difference = absolute(value.minus(constantValue)).div(constantValue.abs());
  return difference.times(100).toFixed(3).replace(/\.?0+$/, "");
}

function isKaprekarDigitHit(value: Big): number | null {
  if (!value.mod(1).eq(0)) return null;
  const numeric = Number(value.toFixed(0));
  if (!Number.isFinite(numeric) || numeric < 1000 || numeric > 9999) return null;

  let current = numeric;
  for (let step = 1; step <= 7; step += 1) {
    if (current === 6174) return step;
    const digits = String(current).padStart(4, "0").split("").sort();
    const ascending = Number(digits.join(""));
    const descending = Number([...digits].reverse().join(""));
    const next = descending - ascending;
    if (next === current || next === 0) return null;
    current = next;
  }

  return current === 6174 ? 7 : null;
}

function patternItems(value: Big): TriviaItem[] {
  if (!value.mod(1).eq(0)) return [];
  const digits = absolute(value).toFixed(0).replace(/^0+(?=\d)/, "");
  if (digits.length < 3) return [];

  const items: TriviaItem[] = [];

  if (/^(\d)\1+$/.test(digits)) {
    items.push({
      id: "pattern-repdigit",
      kind: "pattern",
      title: "A repdigit",
      body: "Every digit is the same. Repdigits are rare in the wild and irresistible in passwords.",
      meta: `×${digits.length}`,
      priority: 46,
    });
  }

  if (
    digits.length >= 4 &&
    ("0123456789".includes(digits) || "9876543210".includes(digits))
  ) {
    items.push({
      id: "pattern-sequential",
      kind: "pattern",
      title: "Sequential digits",
      body: "The digits march in order. Such runs become vanishingly rare as the number grows.",
      priority: 48,
    });
  }

  const unique = new Set(digits.split("")).size;
  if (digits.length >= 6 && unique === digits.length) {
    items.push({
      id: "pattern-distinct",
      kind: "pattern",
      title: "Every digit distinct",
      body: `All ${digits.length} digits are different, a quietly improbable arrangement.`,
      priority: 38,
    });
  }

  const kaprekar = isKaprekarDigitHit(value);
  if (kaprekar !== null && kaprekar > 0) {
    items.push({
      id: "pattern-kaprekar",
      kind: "pattern",
      title: "A Kaprekar route",
      body: `Sort descending, subtract ascending, repeat: this number reaches 6174 in ${kaprekar} step${kaprekar === 1 ? "" : "s"}.`,
      priority: 52,
    });
  }

  return items;
}

function constantItems(value: Big): TriviaItem[] {
  const items: TriviaItem[] = [];

  for (const constant of CONSTANTS) {
    const constantValue = new Big(constant.value);
    const exact = value.eq(constantValue);
    const relative = absolute(value.minus(constantValue)).div(constantValue.abs());
    const near = relative.lte(constant.tolerance);
    const prefix = digitPrefixMatch(value, constant);

    if (!exact && !near && !prefix) continue;

    items.push({
      id: `constant-${constant.id}`,
      kind: "constant",
      title: exact
        ? `${constant.name} — exact match`
        : prefix
          ? `The opening digits of ${constant.name}`
          : `Near ${constant.name}`,
      body: constant.body,
      meta: exact
        ? "exact"
        : near
          ? `Δ ${formatDifference(value, constant)}%`
          : `${constant.name}…`,
      priority: exact ? 90 : near ? 82 : 72,
    });
  }

  return items;
}

export interface TriviaOptions {
  log10: number | null;
  locale: Locale;
}

export function getTrivia(
  value: Big,
  options: Partial<TriviaOptions> = {},
): TriviaItem[] {
  const log10 = options.log10 ?? log10Big(value);
  const items: TriviaItem[] = [];
  const fixed = absolute(value).toFixed(0);

  const special = SPECIAL_NUMBERS[fixed];
  if (special) {
    items.push({
      id: `special-${fixed}`,
      kind: "curiosity",
      title: special.title,
      body: special.body,
      priority: 88,
    });
  }

  items.push(...constantItems(value));

  if (value.mod(1).eq(0)) {
    const numeric = Number(value.toFixed(0));
    if (Number.isFinite(numeric) && HISTORY[numeric]) {
      items.push({
        id: `history-${numeric}`,
        kind: "history",
        title: HISTORY[numeric].title,
        body: HISTORY[numeric].body,
        priority: 70,
      });
    }
  }

  items.push(...patternItems(value));

  const nearest = findNearestAnchors(log10, 1)[0];
  if (nearest) {
    const ratio = absolute(value).div(nearest.anchor.value);
    const label = nearest.anchor.labels[options.locale ?? "en"];
    items.push({
      id: "scale-nearest",
      kind: "scale",
      title: "A landmark nearby",
      body: `About ${formatRatio(ratio)} ${label}. ${nearest.anchor.descriptions[options.locale ?? "en"]}`,
      meta: `10^${nearest.anchor.log10.toFixed(1)}`,
      priority: 20,
    });
  }

  if (items.length === 0) {
    items.push({
      id: "scale-empty",
      kind: "scale",
      title: "A coordinate in the cosmos",
      body: "No famous constant, year or pattern claims this number. It still has an exact place on the logarithmic ladder.",
      priority: 10,
    });
  }

  const seen = new Set<string>();
  return items
    .sort((a, b) => b.priority - a.priority)
    .filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    })
    .slice(0, 4);
}

