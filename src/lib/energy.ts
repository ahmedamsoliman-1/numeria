export interface EnergyPalette {
  /** Primary accent, used for glows, needles and focus rings. */
  primary: string;
  /** Secondary accent, used for gradients and ambient geometry. */
  secondary: string;
  /** Warm terminus of the spectrum, used for cosmic-scale warmth. */
  tertiary: string;
  /** Ready-to-use rgba glow color. */
  glow: string;
  /** Human label for the current energy band. */
  label: string;
  /** 0..1 normalized position on the perceptual energy ramp. */
  intensity: number;
}

type Stop = { at: number; color: [number, number, number] };

const STOPS: Stop[] = [
  { at: -4, color: [34, 211, 238] },
  { at: 0, color: [56, 189, 248] },
  { at: 4, color: [99, 102, 241] },
  { at: 9, color: [139, 92, 246] },
  { at: 14, color: [192, 132, 252] },
  { at: 21, color: [217, 70, 239] },
  { at: 30, color: [244, 114, 182] },
  { at: 42, color: [245, 158, 11] },
  { at: 65, color: [251, 146, 60] },
  { at: 100, color: [253, 224, 71] },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t)),
  ];
}

function rgbToHex([r, g, b]: [number, number, number]) {
  return `#${[r, g, b]
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}

function rgba([r, g, b]: [number, number, number], alpha: number) {
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function sampleRamp(position: number): [number, number, number] {
  if (position <= STOPS[0].at) return STOPS[0].color;
  if (position >= STOPS[STOPS.length - 1].at) {
    return STOPS[STOPS.length - 1].color;
  }

  for (let i = 0; i < STOPS.length - 1; i += 1) {
    const current = STOPS[i];
    const next = STOPS[i + 1];
    if (position >= current.at && position <= next.at) {
      const span = next.at - current.at;
      const t = span === 0 ? 0 : (position - current.at) / span;
      // Smoothstep so color changes feel organic rather than linear.
      const eased = t * t * (3 - 2 * t);
      return mixRgb(current.color, next.color, eased);
    }
  }

  return STOPS[STOPS.length - 1].color;
}

function energyLabel(intensity: number) {
  if (intensity < 0.12) return "Quantum calm";
  if (intensity < 0.32) return "Human scale";
  if (intensity < 0.52) return "Planetary";
  if (intensity < 0.72) return "Stellar";
  if (intensity < 0.9) return "Cosmic";
  return "Beyond scale";
}

/**
 * Maps a base-10 logarithm to a coherent color temperature.
 * Small values are calm cyan; billions drift into violet; cosmic values
 * burn amber and gold.
 */
export function getEnergyPalette(log10Value: number | null | undefined): EnergyPalette {
  const position = Number.isFinite(log10Value) ? (log10Value as number) : 0;
  const intensity = clamp((position - 0) / 100, 0, 1);

  const primary = sampleRamp(position);
  const secondary = sampleRamp(position + 6);
  const tertiary = sampleRamp(position + 18);

  return {
    primary: rgbToHex(primary),
    secondary: rgbToHex(secondary),
    tertiary: rgbToHex(tertiary),
    glow: rgba(primary, 0.34),
    label: energyLabel(intensity),
    intensity,
  };
}

export function energyCssVariables(palette: EnergyPalette): Record<string, string> {
  return {
    "--energy-1": palette.primary,
    "--energy-2": palette.secondary,
    "--energy-3": palette.tertiary,
    "--energy-glow": palette.glow,
  };
}
