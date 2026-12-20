import {
  classifyAbundance,
  digitSumBig,
  FactorizationResult,
  isFibonacci,
  isHappyNumber,
  isPerfectCube,
  isPerfectSquare,
} from "./prime";

export interface DigitAnalytics {
  sum: number;
  root: number;
  frequency: number[];
  distinct: number;
  zeros: number;
  length: number;
  /** Reversed digit string (leading zeros collapse naturally). */
  reverse: string;
}

export type ClassificationId =
  | "even"
  | "odd"
  | "palindrome"
  | "fibonacci"
  | "square"
  | "cube"
  | "harshad"
  | "happy"
  | "narcissistic"
  | "abundant"
  | "perfect"
  | "deficient";

export interface Classification {
  id: ClassificationId;
  value: boolean;
}

function digitalRootFromSum(sum: number): number {
  if (sum === 0) return 0;
  return 1 + ((sum - 1) % 9);
}

export function analyzeDigits(n: bigint): DigitAnalytics {
  const digits = n.toString().replace("-", "");
  const frequency = new Array<number>(10).fill(0);
  let zeros = 0;

  for (const char of digits) {
    const digit = char.charCodeAt(0) - 48;
    frequency[digit] += 1;
    if (digit === 0) zeros += 1;
  }

  const sum = digitSumBig(n);
  return {
    sum,
    root: digitalRootFromSum(sum),
    frequency,
    distinct: frequency.filter((count) => count > 0).length,
    zeros,
    length: digits.length,
    reverse: digits.split("").reverse().join("").replace(/^0+(?=\d)/, ""),
  };
}

const NARCISSISTIC_MAX_DIGITS = 220;

export function classifyInteger(
  n: bigint,
  factorization: FactorizationResult,
): Classification[] {
  const negative = n < 0n;
  const magnitude = negative ? -n : n;
  const digits = magnitude.toString();
  const sum = digitSumBig(magnitude);

  const isEven = magnitude % 2n === 0n;
  const isPalindrome = digits === digits.split("").reverse().join("");
  const isHarshad = sum > 0 && magnitude % BigInt(sum) === 0n;

  const square = isPerfectSquare(magnitude);
  const cube = isPerfectCube(magnitude);

  const isNarcissistic =
    digits.length <= NARCISSISTIC_MAX_DIGITS &&
    digits
      .split("")
      .reduce((acc, char) => acc + BigInt(char.charCodeAt(0) - 48) ** BigInt(digits.length), 0n) ===
      magnitude;

  const abundance = classifyAbundance(factorization.factors);

  return [
    { id: "even", value: isEven },
    { id: "odd", value: !isEven },
    { id: "palindrome", value: isPalindrome },
    { id: "fibonacci", value: digits.length <= 120 && isFibonacci(magnitude) },
    { id: "square", value: square.isSquare },
    { id: "cube", value: cube.isCube },
    { id: "harshad", value: isHarshad },
    { id: "happy", value: isHappyNumber(magnitude) },
    { id: "narcissistic", value: isNarcissistic },
    { id: "abundant", value: abundance === "abundant" },
    { id: "perfect", value: abundance === "perfect" },
    { id: "deficient", value: abundance === "deficient" },
  ];
}
