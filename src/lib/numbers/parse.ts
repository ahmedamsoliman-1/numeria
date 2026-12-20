import Big from "./big";

const MAX_INPUT_LENGTH = 240;

const WORD_MULTIPLIERS: Record<string, number> = {
  hundred: 2,
  thousand: 3,
  k: 3,
  million: 6,
  mn: 6,
  m: 6,
  billion: 9,
  bn: 9,
  b: 9,
  trillion: 12,
  tn: 12,
  t: 12,
  quadrillion: 15,
  quintillion: 18,
  sextillion: 21,
  septillion: 24,
  octillion: 27,
  nonillion: 30,
  decillion: 33,
  googol: 100,
};

const WORD_ONES: Record<string, bigint> = {
  zero: 0n,
  one: 1n,
  two: 2n,
  three: 3n,
  four: 4n,
  five: 5n,
  six: 6n,
  seven: 7n,
  eight: 8n,
  nine: 9n,
  ten: 10n,
  eleven: 11n,
  twelve: 12n,
  thirteen: 13n,
  fourteen: 14n,
  fifteen: 15n,
  sixteen: 16n,
  seventeen: 17n,
  eighteen: 18n,
  nineteen: 19n,
};

const WORD_TENS: Record<string, bigint> = {
  twenty: 20n,
  thirty: 30n,
  forty: 40n,
  fifty: 50n,
  sixty: 60n,
  seventy: 70n,
  eighty: 80n,
  ninety: 90n,
};

const WORD_SCALE_VALUE: Record<string, bigint> = {
  hundred: 10n ** 2n,
  thousand: 10n ** 3n,
  million: 10n ** 6n,
  billion: 10n ** 9n,
  trillion: 10n ** 12n,
  quadrillion: 10n ** 15n,
  quintillion: 10n ** 18n,
  sextillion: 10n ** 21n,
  septillion: 10n ** 24n,
  octillion: 10n ** 27n,
  nonillion: 10n ** 30n,
  decillion: 10n ** 33n,
};

const WORD_GOOGOL = 10n ** 100n;

/**
 * Parse spoken English cardinals into a Big value.
 *
 * Accepted examples: "twenty one thousand and forty", "two googol",
 * "minus seven", "one million two hundred thousand five hundred".
 * Only English words are understood; anything unknown fails closed.
 */
export function parseEnglishWords(input: string): Big | null {
  let text = input
    .toLowerCase()
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return null;

  let negative = false;
  text = text.replace(/^(minus|negative)\s+/, () => {
    negative = true;
    return "";
  });

  const tokens = text
    .replace(/^and\s+|\s+and\b/g, " ")
    .split(" ")
    .filter(Boolean);
  if (tokens.length === 0 || tokens.length > 32) return null;

  let result = 0n;
  let current = 0n;
  let usedGoogol = false;

  for (const raw of tokens) {
    let word = raw;
    if (
      !isWordKnown(word) &&
      word.endsWith("s") &&
      isWordKnown(word.slice(0, -1))
    ) {
      word = word.slice(0, -1);
    }
    if (!isWordKnown(word)) return null;
    if (usedGoogol && word !== "googol") return null;

    if (word === "googol") {
      usedGoogol = true;
      result += (current === 0n ? 1n : current) * WORD_GOOGOL;
      current = 0n;
      continue;
    }

    if (word === "hundred") {
      current = (current === 0n ? 1n : current) * WORD_SCALE_VALUE.hundred;
      continue;
    }

    const scale = WORD_SCALE_VALUE[word];
    if (scale !== undefined) {
      current = (current === 0n ? 1n : current) * scale;
      result += current;
      current = 0n;
      continue;
    }

    const ones = WORD_ONES[word];
    if (ones !== undefined) {
      current += ones;
      continue;
    }

    const tens = WORD_TENS[word];
    if (tens !== undefined) {
      current += tens;
      continue;
    }

    return null;
  }

  const total = result + current;
  if (total === 0n && tokens.length > 1 && !tokens.includes("zero")) {
    return null; // "one zero" style garbage
  }

  try {
    return new Big(negative ? `-${total}` : total.toString());
  } catch {
    return null;
  }
}

function isWordKnown(word: string): boolean {
  return (
    word === "googol" ||
    WORD_ONES[word] !== undefined ||
    WORD_TENS[word] !== undefined ||
    WORD_SCALE_VALUE[word] !== undefined
  );
}


/** Convert Arabic-Indic, Eastern Arabic-Indic and Devanagari digits to ASCII. */
export function toAsciiDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
}

function normalizeSeparators(input: string): string {
  let text = toAsciiDigits(input)
    .replace(/[\u066C\u060C]/g, ",") // Arabic thousands / comma
    .replace(/\u066B/g, ".") // Arabic decimal separator
    .replace(/[\s\u00a0\u202f\u2009_]/g, "")
    .replace(/[€£¥₹₽₺$]/g, "")
    .replace(/[−–—]/g, "-");

  // Drop a trailing currency code such as "USD".
  text = text.replace(/(?:usd|eur|gbp|aed|inr|jpy|sar)$/i, "");

  return text;
}

/**
 * Best-effort decimal / scientific / word-suffix parser.
 *
 * Accepted examples:
 *   2592846145
 *   2,592,846,145
 *   2 592 846 145
 *   2.59e9
 *   -1.2e-7
 *   2.5 billion
 *   18k
 *   0xff
 *   $2,500,000
 *   ٢٬٥٩٢٬٨٤٦٬١٤٥
 *   twenty one thousand and forty
 *   one googol
 */
export function parseNumberInput(input: string): Big | null {
  if (typeof input !== "string") return null;
  if (input.length > MAX_INPUT_LENGTH) return null;

  const trimmed = input.trim();
  if (!trimmed) return null;

  // Spoken English cardinals, e.g. "twenty one thousand and forty".
  if (/^[a-z]/i.test(trimmed)) {
    return parseEnglishWords(trimmed);
  }

  // Hexadecimal / binary / octal literals are exact integers.
  const radixMatch = trimmed.match(/^([+-]?)0([xXbBoO])([0-9a-fA-F]+)$/);
  if (radixMatch) {
    const [, sign, prefix, body] = radixMatch;
    const radix = prefix.toLowerCase() === "x" ? 16 : prefix.toLowerCase() === "b" ? 2 : 8;
    try {
      const asBigInt = body
        .split("")
        .reduce((acc, digit) => acc * BigInt(radix) + BigInt(parseInt(digit, radix)), 0n);
      return new Big(`${sign}${asBigInt.toString()}`);
    } catch {
      return null;
    }
  }

  // Split an optional spoken multiplier from the numeric core.
  const normalized = normalizeSeparators(trimmed);
  const multiplierMatch = normalized.match(
    /^([+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+))\s*(thousands?|millions?|billions?|trillions?|quadrillions?|quintillions?|sextillions?|septillions?|octillions?|nonillions?|decillions?|googols?|hundreds?|k|mn|bn|tn|m|b|t)$/i,
  );

  let core = multiplierMatch ? multiplierMatch[1] : normalized;
  const suffix = multiplierMatch
    ? multiplierMatch[2].toLowerCase().replace(/s$/, "")
    : null;

  if (core.includes(",") && !core.includes(".")) {
    const groups = core.split(",");
    const last = groups[groups.length - 1] ?? "";
    const looksLikeDecimal =
      groups.length === 2 && last.length > 0 && last.length !== 3;
    core = looksLikeDecimal ? groups.join(".") : groups.join("");
  } else {
    core = core.replace(/,/g, "");
  }

  // A single leading/trailing dot is tolerated while typing.
  if (core === "." || core === "-." || core === "+.") return null;
  if (/^[+-]?\.\d+$/.test(core)) core = core.replace(".", "0.");
  if (/^[+-]?\d+\.$/.test(core)) core = `${core}0`;

  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(core)) {
    return null;
  }

  try {
    const value = new Big(core);
    if (!value.c) return null;

    if (suffix) {
      const power = WORD_MULTIPLIERS[suffix];
      if (power === undefined) return null;
      return value.times(new Big(`1e${power}`));
    }

    return value;
  } catch {
    return null;
  }
}

/** Parse an integer string (no separators) into a BigInt safely. */
export function toBigInt(value: Big): bigint | null {
  try {
    if (!value.mod(1).eq(0)) return null;
    const fixed = value.toFixed(0);
    // Guard against parsing non-finite / exponential artifacts.
    if (!/^[+-]?\d+$/.test(fixed)) return null;
    return BigInt(fixed);
  } catch {
    return null;
  }
}

export { MAX_INPUT_LENGTH };
