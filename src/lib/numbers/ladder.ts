import { clampLog10 } from "./log";
import { formatPower } from "./magnitude";

export const LADDER_MIN = 0;
export const LADDER_MAX = 100;

export interface LadderTick {
  exponent: number;
  /** 0..1 across the ladder. */
  position: number;
  label: string;
  major: boolean;
  labelled: boolean;
}

export function getLadderTicks(): LadderTick[] {
  const ticks: LadderTick[] = [];
  for (let exponent = LADDER_MIN; exponent <= LADDER_MAX; exponent += 1) {
    const major = exponent % 3 === 0;
    ticks.push({
      exponent,
      position: (exponent - LADDER_MIN) / (LADDER_MAX - LADDER_MIN),
      label: formatPower(exponent),
      major,
      labelled: major || exponent === LADDER_MAX,
    });
  }
  return ticks;
}

export function logToPosition(log10: number | null): number {
  return (clampLog10(log10, LADDER_MIN, LADDER_MAX) - LADDER_MIN) /
    (LADDER_MAX - LADDER_MIN);
}

export function positionToExponent(position: number): number {
  const clamped = Math.min(1, Math.max(0, position));
  return LADDER_MIN + clamped * (LADDER_MAX - LADDER_MIN);
}

export function decadeLabel(exponent: number): string {
  return formatPower(Math.floor(exponent));
}
