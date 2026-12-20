import Big from "big.js";

/**
 * One global configuration for the decimal engine.
 *
 * `DP` is deliberately generous: ratios between astronomical values should
 * keep a useful mantissa. `PE` keeps fixed notation available for integers
 * up to 10^100000, while `NE` stays conservative so tiny fractions do not
 * explode into pathological strings.
 */
Big.DP = 60;
Big.RM = 1; // round half up
Big.PE = 100_000;
Big.NE = -1_000;

export default Big;
export { Big };
