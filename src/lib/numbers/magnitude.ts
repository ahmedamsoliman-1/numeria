import Big from "./big";
import { log10Big } from "./log";

export interface MagnitudeInfo {
  power: number;
  name: string;
  abbreviation: string;
  shortLabel: string;
}

const SCALE_NAMES: Array<[number, string, string]> = [
  [0, "Units", ""],
  [3, "Thousand", "K"],
  [6, "Million", "M"],
  [9, "Billion", "B"],
  [12, "Trillion", "T"],
  [15, "Quadrillion", "Qa"],
  [18, "Quintillion", "Qi"],
  [21, "Sextillion", "Sx"],
  [24, "Septillion", "Sp"],
  [27, "Octillion", "Oc"],
  [30, "Nonillion", "No"],
  [33, "Decillion", "Dc"],
  [36, "Undecillion", "Ud"],
  [39, "Duodecillion", "Dd"],
  [42, "Tredecillion", "Td"],
  [45, "Quattuordecillion", "Qad"],
  [48, "Quindecillion", "Qid"],
  [51, "Sexdecillion", "Sxd"],
  [54, "Septendecillion", "Spd"],
  [57, "Octodecillion", "Ocd"],
  [60, "Novemdecillion", "Nod"],
  [63, "Vigintillion", "Vg"],
  [66, "Unvigintillion", "Uvg"],
  [69, "Duovigintillion", "Dvg"],
  [72, "Tresvigintillion", "Tvg"],
  [75, "Quattuorvigintillion", "Qavg"],
  [78, "Quinvigintillion", "Qivg"],
  [81, "Sesvigintillion", "Sxvg"],
  [84, "Septemvigintillion", "Spvg"],
  [87, "Octovigintillion", "Ocvg"],
  [90, "Novemvigintillion", "Novg"],
  [93, "Trigintillion", "Tg"],
  [96, "Untrigintillion", "Utg"],
  [99, "Duotrigintillion", "Dtg"],
  [100, "Googol", "G"],
];

const MAGNITUDES: MagnitudeInfo[] = SCALE_NAMES.map(([power, name, abbreviation]) => ({
  power,
  name,
  abbreviation,
  shortLabel: name === "Units" ? "" : name.slice(0, 4),
}));

const BY_POWER = new Map(MAGNITUDES.map((magnitude) => [magnitude.power, magnitude]));

export function getMagnitudeByLog10(log10: number | null): MagnitudeInfo {
  if (log10 === null || !Number.isFinite(log10)) return MAGNITUDES[0];
  if (log10 >= 100) return BY_POWER.get(100) ?? MAGNITUDES[MAGNITUDES.length - 1];

  const floored = Math.floor(log10);
  const power = Math.max(0, Math.floor(floored / 3) * 3);
  return BY_POWER.get(power) ?? MAGNITUDES[0];
}

export function getMagnitude(value: Big): MagnitudeInfo {
  return getMagnitudeByLog10(log10Big(value));
}

export function getScaleLadder(): MagnitudeInfo[] {
  return MAGNITUDES;
}

export function getMagnitudeByName(name: string): MagnitudeInfo | undefined {
  return MAGNITUDES.find((magnitude) => magnitude.name === name);
}

export function formatPower(power: number): string {
  const superscripts: Record<string, string> = {
    "-": "⁻",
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
  return `10${String(power)
    .split("")
    .map((char) => superscripts[char] ?? char)
    .join("")}`;
}

export { MAGNITUDES };
