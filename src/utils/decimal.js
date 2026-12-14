// decimal.js
// Decimal string arithmetic, comparison, scale rules
// Uses decimal.js for precise decimal arithmetic -- NEVER use JS floating point
// for money, quantity, price, fee, cost basis, or any financial computation.

import Decimal from 'decimal.js';

// Decimal.js config -- set global defaults
Decimal.set({
  toExpPos: 1000,
  toExpNeg: 1000,
  precision: 20,
  rounding: Decimal.ROUND_HALF_UP,
});

// Scale constants for financial math
export const SCALE = {
  // Two decimal places for currency/minor units
  CURRENCY: 2,
  // Eight decimal places for asset quantities (adjust per asset class)
  QUANTITY: 8,
  // Ten decimal places for prices (supports sub-cent precision in minor units)
  PRICE: 10,
};

/** Parse a decimal string or number, returning a Decimal instance. */
export function parseDecimal(value) {
  if (value instanceof Decimal) return value;
  if (typeof value === 'number') return new Decimal(value);
  if (typeof value === 'string') return new Decimal(value);
  throw new Error(`Cannot parse decimal from: ${typeof value} = ${value}`);
}

/** Add two decimal values, returning a Decimal instance. */
export function decimalAdd(a, b) {
  return Decimal.add(parseDecimal(a), parseDecimal(b));
}

/** Subtract two decimal values, returning a Decimal instance. */
export function decimalSubtract(a, b) {
  return Decimal.subtract(parseDecimal(a), parseDecimal(b));
}

/** Multiply two decimal values, returning a Decimal instance. */
export function decimalMultiply(a, b) {
  return Decimal.multiply(parseDecimal(a), parseDecimal(b));
}

/** Divide two decimal values, returning a Decimal instance. */
export function decimalDivide(a, b) {
  if (parseDecimal(b).equals(0)) throw new Error('Division by zero');
  return Decimal.divide(parseDecimal(a), parseDecimal(b));
}

/** Round a Decimal to integer using ROUND_HALF_UP. */
export function roundDecimal(value) {
  return Decimal.round(parseDecimal(value), Decimal.ROUND_HALF_UP);
}

/** Int div: divide and round to integer minor units. */
export function intDivide(a, b) {
  return Decimal.divide(parseDecimal(a), parseDecimal(b)).round(0, Decimal.ROUND_HALF_UP).toInteger();
}

/** Compare two decimal values. Returns -1, 0, or 1. */
export function compareDecimal(a, b) {
  return Decimal.compare(parseDecimal(a), parseDecimal(b));
}

/** Check if a Decimal value is zero. */
export function isDecimalZero(d) {
  return parseDecimal(d).isZero();
}

/** Check if a Decimal value is positive ( > 0 ). */
export function isDecimalPositive(d) {
  return Decimal.lt(0, parseDecimal(d)) && !Decimal.lt(parseDecimal(d), 0);
}

/** Check if a Decimal value is non-negative ( >= 0 ). */
export function isDecimalNonNegative(d) {
  return !Decimal.lt(parseDecimal(d), 0);
}

/** Format a Decimal to a string with fixed decimal places. */
export function formatDecimal(d, places = 2) {
  return parseDecimal(d).toString(places);
}

/** Parse "quantity:decimalString" or just "decimalString". */
export function parseQuantity(value) {
  if (value instanceof Decimal) return value;
  if (typeof value === 'number') return new Decimal(value);
  if (typeof value === 'string') return new Decimal(value);
  throw new Error(`Cannot parse quantity from: ${typeof value}`);
}

/** Check scale/precision of a Decimal string. Returns the number of decimal places. */
export function getDecimalScale(str) {
  const decimalPart = str.split('.')[1];
  return decimalPart ? decimalPart.length : 0;
}

// Export for compatibility with money.js style
export default {
  parseDecimal,
  decimalAdd,
  decimalSubtract,
  decimalMultiply,
  decimalDivide,
  roundDecimal,
  intDivide,
  compareDecimal,
  isDecimalZero,
  isDecimalPositive,
  isDecimalNonNegative,
  formatDecimal,
  parseQuantity,
  getDecimalScale,
  SCALE,
};

// Convenience re-exports from money.js
import { minorToString, stringToMinor, addMinor, subtractMinor, multiplyMinor, divideMinor, validateMinor, formatBalance, parseMoneyInput } from './money.js';

// Merge utils
export { minorToString, stringToMinor, addMinor, subtractMinor, multiplyMinor, divideMinor, validateMinor, formatBalance, parseMoneyInput };
