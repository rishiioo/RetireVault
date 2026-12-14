// money.js
// Integer minor-unit helpers with safe arithmetic (documented rounding mode)
// All amounts are in ISO 4217 minor units (cents for USD, etc.
// Rounding: ROUND_HALF_UP (banker's rounding is NOT used; always round half up)

import { Decimal } from 'decimal.js';

/** Convert minor units (integer) to human-readable decimal string. */
export function minorToString(minor, currency = 'USD') {
  if (minor === 0) return `${currency}:0.00`;
  const abs = Math.abs(minor);
  const whole = String(Math.floor(abs / 100));
  const frac = String(abs % 100).padStart(2, '0');
  return `${currency}:${whole}.${frac}`;
}

/** Convert human-readable decimal string to minor units (integer). */
export function stringToMinor(amountStr) {
  // Accept "USD 12.34" or "12.34" or "12.34 USD"
  const cleaned = amountStr.trim().replace(/^[A-Z]{3}\s*/, '').replace(/\s+[A-Z]{3}$/, '');
  const sign = cleaned.startsWith('-') ? -1 : 1;
  const num = Math.abs(cleaned);
  const parsed = Decimal.num(num);
  if (!parsed.isFinite()) throw new Error(`Invalid amount: ${amountStr}`);
  // Two decimal places, convert to minor units
  const d = Decimal.times(parsed, new Decimal(100));
  const integer = d.toInteger(NumberRoundMode.ROUND_HALF_UP);
  return sign * integer;
}

/** Safe addition of two minor-unit integers. Returns minor units. */
export function addMinor(a, b) {
  // Use Decimal for safety, then convert back to integer
  const result = new Decimal(a).plus(b).round(0, NumberRoundMode.ROUND_HALF_UP).toInteger();
  return result; // already integer
}

/** Safe subtraction of two minor-unit integers. Returns minor units. */
export function subtractMinor(a, b) {
  const result = new Decimal(a).minus(b).round(0, NumberRoundMode.ROUND_HALF_UP).toInteger();
  return result;
}

/** Safe multiplication of two minor-unit integers. Returns minor units. */
export function multiplyMinor(a, b) {
  const result = new Decimal(a).times(b).round(0, NumberRoundMode.ROUND_HALF_UP).toInteger();
  return result;
}

/** Safe division of two minor-unit integers. Returns minor units (rounded). */
export function divideMinor(a, b) {
  if (b === 0) throw new Error('Division by zero');
  const result = new Decimal(a).dividedBy(b).round(0, NumberRoundMode.ROUND_HALF_UP).toInteger();
  return result;
}

/** Round half-up to nearest integer (minor units). */
export function roundMinor(value) {
  const d = new Decimal(value);
  return d.toInteger(NumberRoundMode.ROUND_HALF_UP);
}

/** Validate that a value is a non-negative integer (minor units). */
export function validateMinor(value) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new Error(`Expected non-negative integer minor units, got: ${value} (type: ${typeof value})`);
  }
  return value;
}

/** Format balance for display: ISO currency + minor units with 2 decimal places. */
export function formatBalance(minor, currency = 'USD') {
  if (minor === 0) return `${currency}:0.00`;
  const sign = minor < 0 ? '-' : '';
  const abs = Math.abs(minor);
  const whole = String(Math.floor(abs / 100));
  const frac = String(abs % 100).padStart(2, '0');
  return `${sign}${currency}:${whole}.${frac}`;
}

/** Parse "currency:amount" or "amount" from a string. */
export function parseMoneyInput(value) {
  if (typeof value === 'number') {
    return stringToMinor(value.toString());
  }
  if (typeof value === 'string') {
    // Check if format is "USD:12.34" or "USD 12.34" or "12.34" or "12.34 USD"
    const trimmed = value.trim();
    // Try "currency:amount" format
    if (trimmed.includes(':')) {
      const parts = trimmed.split(':');
      if (parts.length === 2 && parts[0].length === 3) {
        return stringToMinor(parts[1]);
      }
    }
    // Try "amount currency" or just "amount"
    const clean = trimmed.replace(/^[A-Z]{3}\s*/, '').replace(/\s+[A-Z]{3}$/, '');
    return stringToMinor(clean);
  }
  throw new Error(`Cannot parse money input: ${value}`);
}
