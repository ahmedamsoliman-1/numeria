import Big from "../big";
import { analyzeNumberCore, analyzeNumberDeep, analyzeNumberFull } from "../numberEngine";
import { parseNumberInput, toAsciiDigits } from "../parse";
import { formatCompact, formatLocalized, formatScientific, toNativeDigits } from "../format";
import { findNearestAnchors, ANCHORS } from "../anchors";
import { getLadderTicks, logToPosition, positionToExponent } from "../ladder";
import { getTrivia } from "../trivia";
import { getMagnitudeByLog10 } from "../magnitude";
import { DICTIONARIES, interpolate, type DictKey } from "@/lib/i18n/dictionary";

describe("parseNumberInput", () => {
  it("parses plain, grouped and signed numbers", () => {
    expect(parseNumberInput("2592846145")?.toString()).toBe("2592846145");
    expect(parseNumberInput("2,592,846,145")?.toString()).toBe("2592846145");
    expect(parseNumberInput("-42")?.toString()).toBe("-42");
    expect(parseNumberInput("  0.5 ")?.toString()).toBe("0.5");
  });

  it("parses radix literals", () => {
    expect(parseNumberInput("0x1f")?.toString()).toBe("31");
    expect(parseNumberInput("0b1010")?.toString()).toBe("10");
    expect(parseNumberInput("0o17")?.toString()).toBe("15");
  });

  it("parses spoken English cardinals", () => {
    expect(parseNumberInput("twenty one thousand and forty")?.toString()).toBe("21040");
    expect(parseNumberInput("one googol")?.toString()).toBe(`1${"0".repeat(100)}`);
    expect(parseNumberInput("two googol")?.toString()).toBe(`2${"0".repeat(100)}`);
    expect(parseNumberInput("negative two billion")?.toString()).toBe("-2000000000");
    expect(parseNumberInput("one hundred and five")?.toString()).toBe("105");
    expect(parseNumberInput("twenty purple")).toBeNull();
    expect(parseNumberInput("and")).toBeNull();
  });

  it("parses numeric multiplier suffixes", () => {
    expect(parseNumberInput("2.5 billion")?.toString()).toBe("2500000000");
    expect(parseNumberInput("18k")?.toString()).toBe("18000");
    expect(parseNumberInput("1 googol")?.toString()).toBe(`1${"0".repeat(100)}`);
  });

  it("parses localized digits and French decimal commas", () => {
    expect(parseNumberInput("٢٥٧")?.toString()).toBe("257");
    expect(toAsciiDigits("२५७")).toBe("257");
    expect(parseNumberInput("12,5")?.toString()).toBe("12.5");
    expect(parseNumberInput("1,234")?.toString()).toBe("1234");
  });

  it("fails closed on garbage", () => {
    expect(parseNumberInput("")).toBeNull();
    expect(parseNumberInput("abc")).toBeNull();
    expect(parseNumberInput("٢٥ٍ")).toBeNull();
    expect(parseNumberInput("nope123")).toBeNull();
  });
});

describe("analyzeNumberFull", () => {
  const model = analyzeNumberFull("2592846145")!;

  it("produces the core representations", () => {
    expect(model).not.toBeNull();
    expect(model.core.formatted).toBe("2,592,846,145");
    expect(model.core.compact).toBe("2.59B");
    expect(model.core.scientific.unicode).toBe("2.592846 × 10⁹");
    expect(model.core.magnitude.name).toBe("Billion");
    expect(model.core.log10).toBeCloseTo(9.4137, 3);
    expect(model.core.words.en.text).toContain("two billion");
    expect(model.core.words.en.supported).toBe(true);
    expect(model.core.localized.ar).toBe("٢٬٥٩٢٬٨٤٦٬١٤٥");
    expect(model.core.localized.hi).toBe("२,५९,२८,४६,१४५");
    expect(model.core.sign).toBe("positive");
    expect(model.core.isInteger).toBe(true);
    expect(model.core.digits).toBe(10);
  });

  it("factorizes with a deterministic method", () => {
    expect(model.deep.factorization?.complete).toBe(true);
    expect(model.deep.factorization?.method).toBe("trial-division");
    const product = model.deep.factorization!.factors
      .map((factor) => BigInt(factor.prime) ** BigInt(factor.exponent))
      .reduce((a, b) => a * b, 1n);
    expect(product.toString()).toBe("2592846145");
    expect(model.deep.primality?.label).toBe("composite");
  });

  it("exposes digit analytics and encoding", () => {
    expect(model.deep.digitAnalytics?.sum).toBe(46);
    expect(model.deep.digitAnalytics?.root).toBe(1);
    expect(model.deep.digitAnalytics?.reverse).toBe("5416482952");
    expect(model.deep.encoding?.binary.startsWith("10011010100")).toBe(true);
    expect(model.deep.encoding?.hexadecimal).toBe("9A8BB141");
    expect(model.deep.encoding?.bitLength).toBe(32);
    expect(model.deep.timestamp.status).toBe("valid");
    expect(model.deep.relativistic.map((group) => group.id)).toEqual([
      "time",
      "distance",
      "stack",
    ]);
    expect(model.deep.trivia.length).toBeGreaterThan(0);
  });

  it("classifies 1e100 as a googol with per-language words", () => {
    const googol = analyzeNumberFull("1e100")!;
    expect(googol.core.magnitude.name).toBe("Googol");
    expect(googol.core.words.en.text).toBe("one googol");
    expect(googol.core.words.ar.text).toBe("غوغول واحد");
    expect(googol.core.words.fr.text).toBe("un googol");
    expect(googol.core.words.hi.text).toBe("एक गूगोल");
    expect(googol.deep.factorization?.complete).toBe(true);
    expect(googol.deep.factorization?.factors).toEqual([
      { prime: "2", exponent: 100 },
      { prime: "5", exponent: 100 },
    ]);
    expect(googol.deep.timestamp.status).toBe("out-of-range");
  });

  it("marks word limits per language", () => {
    expect(analyzeNumberFull("1e30")!.core.words.en.supported).toBe(false);
    expect(analyzeNumberFull("1e24")!.core.words.ar.supported).toBe(false);
    expect(analyzeNumberFull("1e19")!.core.words.hi.supported).toBe(false);
    expect(analyzeNumberFull("1e30")!.core.words.fr.supported).toBe(false);
  });

  it("handles zero, unit, negatives and decimals", () => {
    const zero = analyzeNumberFull("0")!;
    expect(zero.core.sign).toBe("zero");
    expect(zero.deep.primality?.label).toBe("zero");

    const unit = analyzeNumberFull("1")!;
    expect(unit.deep.primality?.label).toBe("unit");

    const negative = analyzeNumberFull("-7")!;
    expect(negative.core.sign).toBe("negative");
    expect(negative.deep.primality?.label).toBe("prime");
    expect(negative.deep.encoding?.sign).toBe("-");
    expect(negative.deep.encoding?.magnitude).toBe(7n);

    const decimal = analyzeNumberFull("0.5")!;
    expect(decimal.core.isInteger).toBe(false);
    expect(decimal.deep.primality).toBeNull();
    expect(decimal.deep.digitAnalytics).toBeNull();
    expect(decimal.deep.encoding).toBeNull();
    expect(decimal.core.words.en.text).toBe("zero point five");
  });

  it("returns a probable prime for a large Mersenne prime", () => {
    const mersenne = analyzeNumberFull("618970019642690137449562111")!; // 2^89 - 1
    expect(mersenne.deep.primality?.label).toBe("probable-prime");
    expect(mersenne.deep.primality?.deterministic).toBe(false);
    expect(mersenne.deep.factorization?.complete).toBe(true);
  });

  it("caps factorization work on huge composites", () => {
    const huge = analyzeNumberFull(
      "1234567890123456789012345678901234567890123456789012345678",
    )!;
    expect(huge.deep.factorization?.complete).toBe(false);
    expect(huge.deep.factorization?.remaining).not.toBeNull();
    expect(huge.deep.factorization?.factors.length).toBeGreaterThan(0);
    expect(huge.deep.primality?.label).toBe("composite");
  });

  it("returns null for invalid input", () => {
    expect(analyzeNumberFull("not a number")).toBeNull();
  });
});

describe("formatting", () => {
  it("compacts values sensibly", () => {
    expect(formatCompact(new Big("-2592846145"))).toBe("-2.59B");
    expect(formatCompact(new Big("0.00000123"))).toBe("1.2 × 10⁻⁶");
    expect(formatCompact(new Big("1e100"))).toBe("1 googol");
    expect(formatCompact(new Big("1500"))).toBe("1.5K");
    expect(formatCompact(new Big("0"))).toBe("0");
  });

  it("formats scientific and localized values", () => {
    expect(formatScientific(new Big("0.00042")).unicode).toBe("4.2 × 10⁻⁴");
    expect(formatLocalized(new Big("-1234.5"), "en")).toBe("-1,234.5");
    expect(formatLocalized(new Big("-1234.5"), "ar")).toBe("-١٬٢٣٤٫٥");
    expect(toNativeDigits("259", "ar")).toBe("٢٥٩");
    expect(getMagnitudeByLog10(100).name).toBe("Googol");
  });
});

describe("anchors and ladder", () => {
  it("finds nearest anchors ordered by distance", () => {
    const nearest = findNearestAnchors(9.4);
    expect(nearest.length).toBeGreaterThan(0);
    for (let i = 1; i < nearest.length; i += 1) {
      expect(nearest[i].distance).toBeGreaterThanOrEqual(nearest[i - 1].distance);
    }
    expect(ANCHORS.length).toBe(9);
    expect(ANCHORS.map((anchor) => anchor.id)).toContain("googol");
  });

  it("maps the ladder round trip", () => {
    expect(getLadderTicks().length).toBe(101);
    expect(positionToExponent(logToPosition(9.4))).toBeCloseTo(9.4, 5);
    expect(logToPosition(null)).toBe(0);
  });
});

describe("trivia", () => {
  it("recognises famous numbers", () => {
    expect(getTrivia(new Big("42")).some((item) => item.id === "special-42")).toBe(true);
    expect(getTrivia(new Big("6174")).some((item) => item.kind === "pattern")).toBe(true);
    expect(getTrivia(new Big("111111")).some((item) => item.id === "pattern-repdigit")).toBe(true);
    expect(
      getTrivia(new Big("314159265358979")).some((item) => item.id === "constant-pi"),
    ).toBe(true);
    expect(getTrivia(new Big("18446744073709551616")).some((item) => item.kind === "scale")).toBe(
      true,
    );
  });

  it("localizes landmark trivia", () => {
    const localized = getTrivia(new Big("2592846145"), { locale: "ar" });
    expect(localized.some((item) => item.kind === "scale")).toBe(true);
  });
});

describe("dictionaries", () => {
  const enKeys = Object.keys(DICTIONARIES.en) as DictKey[];

  it("covers every key in every locale", () => {
    for (const locale of ["ar", "fr", "hi"] as const) {
      const keys = Object.keys(DICTIONARIES[locale]) as DictKey[];
      const missing = enKeys.filter((key) => !keys.includes(key));
      expect(missing).toEqual([]);
      expect(keys.length).toBe(enKeys.length);
    }
  });

  it("interpolates values", () => {
    expect(interpolate(DICTIONARIES.fr["share.title"], { number: "42" })).toBe("Numeria — 42");
    expect(interpolate("منذ {x} يوم", { x: toNativeDigits("3", "ar") })).toBe("منذ ٣ يوم");
  });
});

describe("core/deep split", () => {
  it("keeps core analysis fast and serializable", () => {
    const core = analyzeNumberCore(new Big("1234567890123456789012345"))!;
    expect(JSON.parse(JSON.stringify(core)).normalized).toBe(
      "1234567890123456789012345",
    );
    const deep = analyzeNumberDeep(core);
    expect(typeof deep.timestamp.seconds).toBe("string");
  });
});
