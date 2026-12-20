import Big from "./big";

/**
 * Returns log10 of a number without converting the full value to a JS float.
 * `null` is returned for zero and non-finite input.
 */
export function log10Big(value: Big): number | null {
  if (value.eq(0)) return null;

  const exponential = value.abs().toExponential();
  const [mantissa, exponent] = exponential.split("e");
  const mantissaNumber = Number(mantissa);
  const exponentNumber = Number(exponent);

  if (!Number.isFinite(mantissaNumber) || !Number.isFinite(exponentNumber)) {
    return null;
  }

  return exponentNumber + Math.log10(mantissaNumber);
}

/** Clamp a logarithm into the visual ladder domain. */
export function clampLog10(value: number | null, min = 0, max = 100) {
  if (value === null || !Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/** 10^exponent as a decimal string, safe for Big. */
export function powerOfTen(exponent: number): Big {
  if (Number.isInteger(exponent)) {
    return new Big(`1e${exponent}`);
  }
  return new Big(10).pow(exponent);
}
