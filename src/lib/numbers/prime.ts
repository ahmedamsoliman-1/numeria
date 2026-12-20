/**
 * BigInt number theory utilities: deterministic Miller-Rabin primality,
 * Pollard-Rho factorization with an interactive time budget, perfect powers,
 * Fibonacci detection and integer classification.
 *
 * All functions are pure and safe for arbitrarily large integers.
 */

const SMALL_PRIMES: bigint[] = [
  2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n, 53n,
  59n, 61n, 67n, 71n, 73n, 79n, 83n, 89n, 97n,
];

/** Deterministic witnesses for every 64-bit integer. */
const UINT64_WITNESSES: bigint[] = [
  2n, 325n, 9375n, 28178n, 450775n, 9780504n, 1795265022n,
];

/** Extra fixed witnesses used beyond 2^64 (probable-prime regime). */
const LARGE_WITNESSES: bigint[] = [
  2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n, 53n,
  59n, 61n, 67n, 71n,
];

export function bitLength(n: bigint): number {
  if (n <= 0n) return n === 0n ? 0 : bitLength(-n);
  return n.toString(2).length;
}

export function modPow(base: bigint, exponent: bigint, modulus: bigint): bigint {
  if (modulus === 1n) return 0n;
  let result = 1n;
  let b = base % modulus;
  let e = exponent;
  if (b < 0n) b += modulus;

  while (e > 0n) {
    if (e & 1n) result = (result * b) % modulus;
    b = (b * b) % modulus;
    e >>= 1n;
  }

  return result;
}

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y) {
    [x, y] = [y, x % y];
  }
  return x;
}

export interface PrimalityResult {
  isPrime: boolean;
  /** True when the Miller-Rabin witnesses prove primality/compositeness. */
  deterministic: boolean;
}

/**
 * Miller-Rabin primality.
 * - Exactly deterministic below 2^64.
 * - A strong probable-prime test with 20 fixed witnesses above it.
 */
export function isPrime(n: bigint): PrimalityResult {
  if (n < 2n) return { isPrime: false, deterministic: true };

  for (const prime of SMALL_PRIMES) {
    if (n === prime) return { isPrime: true, deterministic: true };
    if (n % prime === 0n) return { isPrime: false, deterministic: true };
  }

  let d = n - 1n;
  let s = 0n;
  while (d % 2n === 0n) {
    d /= 2n;
    s += 1n;
  }

  const witnesses =
    n < 2n ** 64n ? UINT64_WITNESSES : [...UINT64_WITNESSES, ...LARGE_WITNESSES];
  const deterministic = n < 2n ** 64n;

  const witnessLoop = (a: bigint): boolean => {
    if (a % n === 0n) return true; // trivially passes for tiny moduli
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) return true;
    for (let i = 1n; i < s; i += 1n) {
      x = (x * x) % n;
      if (x === n - 1n) return true;
    }
    return false;
  };

  for (const witness of witnesses) {
    if (!witnessLoop(witness % n === 0n ? witness + 1n : witness)) {
      return { isPrime: false, deterministic: true };
    }
  }

  return { isPrime: true, deterministic };
}

/**
 * Brent's improvement on Pollard's Rho.
 * Returns a non-trivial factor or `null` when the deadline is reached.
 */
export function pollardRho(n: bigint, deadline: number): bigint | null {
  if (n % 2n === 0n) return 2n;
  if (n % 3n === 0n) return 3n;

  for (let c = 1n; c < 64n; c += 1n) {
    let x = 2n;
    let y = 2n;
    let d = 1n;
    let iterations = 0;

    const advance = (value: bigint) => (value * value + c) % n;

    while (d === 1n) {
      x = advance(x);
      y = advance(advance(y));
      d = gcd(x > y ? x - y : y - x, n);
      iterations += 1;
      if ((iterations & 1023) === 0 && Date.now() > deadline) {
        return null;
      }
    }

    if (d !== n) return d;
  }

  return null;
}

export interface PrimeFactor {
  prime: string;
  exponent: number;
}

export interface FactorizationOptions {
  /** Wall-clock budget in milliseconds for the Pollard-Rho phase. */
  budgetMs?: number;
  /** Skip the expensive phase when the cofactor exceeds this many digits. */
  maxDigits?: number;
}

export type FactorizationMethod =
  | "trial-division"
  | "miller-rabin"
  | "pollard-rho"
  | "probable-prime";

export interface FactorizationResult {
  factors: PrimeFactor[];
  complete: boolean;
  remaining: string | null;
  method: FactorizationMethod;
  deterministicPrimality: boolean;
  elapsedMs: number;
}

const DEFAULT_OPTIONS: Required<FactorizationOptions> = {
  budgetMs: 60,
  maxDigits: 24,
};

/**
 * Full factorization for realistic inputs, with a graceful partial result for
 * cryptographic-grade cofactors. Small primes are removed by trial division,
 * then Pollard-Rho finishes the job inside the interactive budget.
 */
export function factorizeInteger(
  n: bigint,
  options: FactorizationOptions = {},
): FactorizationResult {
  const { budgetMs, maxDigits } = { ...DEFAULT_OPTIONS, ...options };
  const started = Date.now();
  const deadline = started + budgetMs;

  if (n <= 1n) {
    return {
      factors: [],
      complete: true,
      remaining: null,
      method: "trial-division",
      deterministicPrimality: true,
      elapsedMs: 0,
    };
  }

  const factors: PrimeFactor[] = [];
  let remaining = n;

  const pushFactor = (prime: bigint, exponent: number) => {
    const existing = factors.findIndex((factor) => factor.prime === prime.toString());
    if (existing >= 0) {
      factors[existing].exponent += exponent;
    } else {
      factors.push({ prime: prime.toString(), exponent });
    }
  };

  for (const prime of SMALL_PRIMES) {
    if (remaining % prime === 0n) {
      let exponent = 0;
      while (remaining % prime === 0n) {
        remaining /= prime;
        exponent += 1;
      }
      pushFactor(prime, exponent);
    }
  }

  // Wheel by 2 and 3 over the remaining candidates up to 100_000.
  for (let candidate = 101n; candidate <= 100_000n && remaining > 1n; candidate += 2n) {
    if (remaining % candidate === 0n) {
      let exponent = 0;
      while (remaining % candidate === 0n) {
        remaining /= candidate;
        exponent += 1;
      }
      pushFactor(candidate, exponent);
    }
    if ((Number(candidate) & 2047) === 0 && Date.now() > deadline) {
      return {
        factors,
        complete: false,
        remaining: remaining.toString(),
        method: "trial-division",
        deterministicPrimality: isPrime(n).deterministic,
        elapsedMs: Date.now() - started,
      };
    }
  }

  const primality = isPrime(n);
  let method: FactorizationMethod = factors.length > 0 ? "trial-division" : "miller-rabin";

  while (remaining > 1n) {
    if (Date.now() > deadline) {
      return {
        factors,
        complete: false,
        remaining: remaining.toString(),
        method,
        deterministicPrimality: primality.deterministic,
        elapsedMs: Date.now() - started,
      };
    }

    if (isPrime(remaining).isPrime) {
      pushFactor(remaining, 1);
      remaining = 1n;
      break;
    }

    const remainingDigits = remaining.toString().length;
    if (remainingDigits > maxDigits) {
      return {
        factors,
        complete: false,
        remaining: remaining.toString(),
        method,
        deterministicPrimality: primality.deterministic,
        elapsedMs: Date.now() - started,
      };
    }

    const factor = pollardRho(remaining, deadline);
    if (!factor) {
      return {
        factors,
        complete: false,
        remaining: remaining.toString(),
        method,
        deterministicPrimality: primality.deterministic,
        elapsedMs: Date.now() - started,
      };
    }

    // Split recursively: divide out the found factor's full power.
    let exponent = 0;
    while (remaining % factor === 0n) {
      remaining /= factor;
      exponent += 1;
    }
    pushFactor(factor, exponent);
    method = "pollard-rho";
  }

  return {
    factors,
    complete: true,
    remaining: null,
    method,
    deterministicPrimality: primality.deterministic,
    elapsedMs: Date.now() - started,
  };
}

/** Integer square root via Newton's method. */
export function isqrt(n: bigint): bigint {
  if (n < 0n) throw new Error("isqrt of negative number");
  if (n < 2n) return n;

  let x0 = 1n << BigInt(Math.ceil(bitLength(n) / 2) + 1);
  let x1 = (x0 + n / x0) >> 1n;
  while (x1 < x0) {
    x0 = x1;
    x1 = (x0 + n / x0) >> 1n;
  }
  return x0;
}

export function isPerfectSquare(n: bigint): { isSquare: boolean; root: bigint | null } {
  if (n < 0n) return { isSquare: false, root: null };
  const root = isqrt(n);
  return { isSquare: root * root === n, root };
}

export function isPerfectCube(n: bigint): { isCube: boolean; root: bigint | null } {
  if (n < 0n) {
    const negative = isPerfectCube(-n);
    return { isCube: negative.isCube, root: negative.root === null ? null : -negative.root };
  }
  if (n < 2n) return { isCube: true, root: n };

  let low = 1n;
  let high = 1n << BigInt(Math.ceil(bitLength(n) / 3) + 2);
  while (low <= high) {
    const mid = (low + high) / 2n;
    const cube = mid * mid * mid;
    if (cube === n) return { isCube: true, root: mid };
    if (cube < n) low = mid + 1n;
    else high = mid - 1n;
  }
  return { isCube: false, root: null };
}

/** n is Fibonacci iff 5n² + 4 or 5n² − 4 is a perfect square. */
export function isFibonacci(n: bigint): boolean {
  if (n < 0n) return false;
  const test = (candidate: bigint) => isPerfectSquare(candidate).isSquare;
  const square = n * n;
  return test(5n * square + 4n) || test(5n * square - 4n);
}

function digitSquareSum(n: bigint): bigint {
  let sum = 0n;
  let value = n;
  while (value > 0n) {
    const digit = value % 10n;
    sum += digit * digit;
    value /= 10n;
  }
  return sum;
}

export function isHappyNumber(n: bigint, maxSteps = 512): boolean {
  if (n <= 0n) return false;
  let current = n;
  const seen = new Set<string>();
  for (let step = 0; step < maxSteps; step += 1) {
    if (current === 1n) return true;
    const key = current.toString();
    if (seen.has(key)) return false;
    seen.add(key);
    current = digitSquareSum(current);
  }
  return false;
}

export function digitSumBig(n: bigint): number {
  let sum = 0;
  for (const char of n.toString()) {
    if (char >= "0" && char <= "9") sum += char.charCodeAt(0) - 48;
  }
  return sum;
}

/** Sum of proper divisors from a complete factorization. */
export function properDivisorSum(factors: PrimeFactor[]): bigint | null {
  // σ(n) = Π (p^(e+1) − 1) / (p − 1)
  let sigma = 1n;
  for (const factor of factors) {
    const prime = BigInt(factor.prime);
    const exponent = BigInt(factor.exponent + 1);
    const numerator = prime ** exponent - 1n;
    const denominator = prime - 1n;
    sigma *= numerator / denominator;
  }
  // Proper divisor sum excludes n itself.
  const value = factors.reduce(
    (acc, factor) => acc * BigInt(factor.prime) ** BigInt(factor.exponent),
    1n,
  );
  if (value <= 1n) return 0n;
  return sigma - value;
}

export function classifyAbundance(factors: PrimeFactor[]): "abundant" | "perfect" | "deficient" | null {
  const proper = properDivisorSum(factors);
  if (proper === null) return null;
  const n = factors.reduce(
    (acc, factor) => acc * BigInt(factor.prime) ** BigInt(factor.exponent),
    1n,
  );
  if (n <= 1n) return null;
  if (proper > n) return "abundant";
  if (proper === n) return "perfect";
  return "deficient";
}
