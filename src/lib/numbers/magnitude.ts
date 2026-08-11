import Big from 'big.js';

export interface MagnitudeInfo {
  power: number;
  name: string;
  abbreviation: string;
}

const MAGNITUDES: MagnitudeInfo[] = [
  { power: 0, name: 'Units', abbreviation: '' },
  { power: 3, name: 'Thousand', abbreviation: 'K' },
  { power: 6, name: 'Million', abbreviation: 'M' },
  { power: 9, name: 'Billion', abbreviation: 'B' },
  { power: 12, name: 'Trillion', abbreviation: 'T' },
  { power: 15, name: 'Quadrillion', abbreviation: 'Q' },
  { power: 18, name: 'Quintillion', abbreviation: 'Qi' },
  { power: 21, name: 'Sextillion', abbreviation: 'Sx' },
  { power: 24, name: 'Septillion', abbreviation: 'Sp' },
  { power: 27, name: 'Octillion', abbreviation: 'Oc' },
  { power: 30, name: 'Nonillion', abbreviation: 'No' },
  { power: 33, name: 'Decillion', abbreviation: 'Dc' },
];

export function getMagnitude(value: Big): MagnitudeInfo {
  const absValue = value.abs();
  if (absValue.lt(1000)) return MAGNITUDES[0];

  const log10 = absValue.toExponential().split('e')[1];
  const power = parseInt(log10, 10);
  
  // Find the largest magnitude that is less than or equal to the power
  const mag = [...MAGNITUDES].reverse().find(m => m.power <= power);
  
  return mag || MAGNITUDES[0];
}

export function getScaleLadder(): MagnitudeInfo[] {
  return MAGNITUDES;
}
