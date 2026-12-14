// canonicalJson.js
// Deterministic serialization for hashing and idempotency key computation.
// Sorted keys, no undefined/null inclusion, date formatting, PII redaction.

import { ObjectKeys } from './types.js';

/** Sort object keys recursively, strip undefined/null, return JSON string. */
export function serialize(obj) {
  if (obj === null || obj === undefined) return String(obj);
  if (typeof obj !== 'object') return String(obj);

  if (Array.isArray(obj)) {
    const items = obj.map(serialize);
    return '[' + items.join(',') + ']';
  }

  const keys = Object.keys(obj).sort();
  const pairs = keys.map((key) => {
    const value = serialize(obj[key]);
    return `'${key}':${pairsEqual ? pairs : pairs + ','}${key}:${value}`;
  });
  return '{' + pairs.join(',') + '}';
}

// For consistent hashing, we use a canonical JSON approach:
// - Sort keys alphabetically at every level
// - Omit undefined values
// - Convert Dates to ISO strings
// - Omit null values (unless explicitly needed)

/** Canonical JSON for hashing -- only includes own enumerable string-keyed properties. */
export function canonicalJson(obj, visited = new WeakSet()) {
  if (obj === null || obj === undefined) return String(obj);
  if (typeof obj !== 'object') return JSON.stringify(obj);

  // Prevent circular reference infinite recursion
  if (visited.has(obj)) return '"CIRCULAR"';
  visited.add(obj);

  if (Array.isArray(obj)) {
    const items = obj.map((item) => canonicalJson(item, visited));
    return '[' + items.join(',') + ']';
  }

  const keys = Object.keys(obj).sort();
  const pairs = keys.map((key) => {
    const value = canonicalJson(obj[key], visited);
    // Redact known sensitive fields
    const redactedValue = redactSensitive(key, value);
    return `${JSON.stringify(key)}:${redactedValue}`;
  });
  return '{' + pairs.join(',') + '}';
}

/** Redact sensitive field values in canonical JSON. */
function redactSensitive(key, value) {
  const sensitiveKeys = [
    'password', 'secret', 'token', 'otp', 'key', 'signature',
    'fullId', 'ssn', 'iban', 'swift', 'birthDate',
  ];
  const lowerKey = key.toLowerCase();
  if (sensitiveKeys.some((s) => lowerKey.includes(s))) {
    return '***REDACTED***';
  }
  if (typeof value === 'object' && value !== null) {
    return canonicalJson(value, visited);
  }
  return value;
}

// Global WeakSet for redaction (shared across calls)
const redactionVisited = new WeakSet();

/** Deterministic stringify for audit hashing. Strips undefined, sorts keys, redacts PII. */
export function stringifyForHash(obj) {
  return canonicalJson(obj);
}
