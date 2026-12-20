export interface Discovery {
  id: string;
  value: string;
  title: string;
  story: string;
  kind: "mathematics" | "physics" | "cosmos" | "culture" | "computing";
}

export interface Preset {
  value: string;
  label: string;
  title: string;
}

export const PRESETS: Preset[] = [
  { value: "42", label: "42", title: "The answer" },
  { value: "1729", label: "1,729", title: "Taxicab number" },
  { value: "1000000", label: "10⁶", title: "One million" },
  { value: "4294967296", label: "2³²", title: "IPv4 space" },
  { value: "8100000000", label: "8.1B", title: "Everyone alive" },
  { value: "1000000000000", label: "10¹²", title: "One trillion" },
  { value: "602214076000000000000000", label: "Nₐ", title: "Avogadro's number" },
  {
    value:
      "10000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
    label: "10¹⁰⁰",
    title: "A googol",
  },
];

export const DISCOVERIES: Discovery[] = [
  {
    id: "numeria-specimen",
    value: "2592846145",
    title: "Numeria's specimen",
    story:
      "Ten digits, four words in every language, and enough seconds to span 82 human years. This is the number the engine was tuned against.",
    kind: "mathematics",
  },
  {
    id: "speed-of-light",
    value: "299792458",
    title: "The speed of light",
    story:
      "In one second light crosses 299,792,458 metres. Since 1983 this exact integer has defined the metre itself.",
    kind: "physics",
  },
  {
    id: "hardy-ramanujan",
    value: "1729",
    title: "The Hardy–Ramanujan number",
    story:
      "1729 is the smallest number expressible as the sum of two cubes in two different ways: 1³ + 12³ and 9³ + 10³.",
    kind: "mathematics",
  },
  {
    id: "kaprekar",
    value: "6174",
    title: "Kaprekar's constant",
    story:
      "Take any four-digit number with at least two different digits, sort its digits descending and ascending, subtract, and repeat. You always land on 6174 within seven steps.",
    kind: "mathematics",
  },
  {
    id: "answer",
    value: "42",
    title: "The answer",
    story:
      "Douglas Adams made 42 the answer to life, the universe and everything. It is also the number of partitions of 10 and a pronic number.",
    kind: "culture",
  },
  {
    id: "ipv4",
    value: "4294967296",
    title: "The IPv4 horizon",
    story:
      "2³² is 4,294,967,296 — the number of distinct addresses in the original 32-bit internet. We ran out.",
    kind: "computing",
  },
  {
    id: "uint64",
    value: "18446744073709551616",
    title: "2⁶⁴",
    story:
      "Eighteen quintillion, four hundred forty-six quadrillion, seven hundred forty-four trillion, seventy-three billion, seven hundred nine million, five hundred fifty-one thousand, six hundred sixteen. The upper edge of an unsigned 64-bit integer.",
    kind: "computing",
  },
  {
    id: "avogadro",
    value: "602214076000000000000000",
    title: "Avogadro's number",
    story:
      "6.02214076 × 10²³ particles per mole. It is one of the handful of constants that stitches the atomic world to the human one.",
    kind: "physics",
  },
  {
    id: "everyone-alive",
    value: "8100000000",
    title: "Everyone alive",
    story:
      "Around 8.1 billion people share the planet in the mid-2020s. The number is large, yet it fits inside a single breath of the cosmic scale.",
    kind: "cosmos",
  },
  {
    id: "milky-way",
    value: "100000000000",
    title: "A galaxy of stars",
    story:
      "The Milky Way holds on the order of 100 billion stars. Count one per second and you would need more than three thousand years.",
    kind: "cosmos",
  },
  {
    id: "atoms-universe",
    value:
      "100000000000000000000000000000000000000000000000000000000000000000000000000000000",
    title: "Atoms in the observable universe",
    story:
      "Roughly 10⁸⁰ baryons — a number so vast that a googol still dwarfs it by twenty orders of magnitude.",
    kind: "cosmos",
  },
  {
    id: "googol",
    value:
      "10000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
    title: "A googol",
    story:
      "1 followed by 100 zeros. It has no physical counterpart we know; it exists purely as a landmark of the mind.",
    kind: "mathematics",
  },
  {
    id: "year-seconds",
    value: "31557600",
    title: "A year in seconds",
    story:
      "31,557,600 seconds is a Julian year. It is the quiet conversion behind every 'if this were seconds' reading.",
    kind: "physics",
  },
  {
    id: "cyclic-142857",
    value: "142857",
    title: "The cyclic number",
    story:
      "Multiply 142857 by 2, 3, 4, 5 or 6 and the same six digits reappear in a rotated order. It is the repeating part of 1/7.",
    kind: "mathematics",
  },
  {
    id: "munchausen",
    value: "3435",
    title: "A Munchausen number",
    story:
      "3435 equals 3³ + 4⁴ + 3³ + 5⁵. Each digit is raised to its own power — a number that lifts itself by its own digits.",
    kind: "mathematics",
  },
  {
    id: "moon-distance",
    value: "384400000",
    title: "To the Moon",
    story:
      "The average Earth–Moon distance is about 384,400 kilometres. Light makes the trip in roughly 1.28 seconds.",
    kind: "cosmos",
  },
];

export function pickDiscovery(currentValue: string): Discovery {
  const normalizedCurrent = currentValue.replace(/^[+-]/, "");
  const candidates = DISCOVERIES.filter(
    (discovery) => discovery.value.replace(/^[+-]/, "") !== normalizedCurrent,
  );
  const pool = candidates.length > 0 ? candidates : DISCOVERIES;
  return pool[Math.floor(Math.random() * pool.length)];
}
