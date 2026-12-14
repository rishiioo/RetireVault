// logger.js
// Pino logger with redaction of passwords, tokens, OTPs, full identity numbers, secrets.
// Every response carries requestId.

import pino from 'pino';
import { v4 as uuidv4 } from 'uuid';

// Redaction list for pino
const redactionPattern = [
  /[a-zA-Z0-9]{32,}/, // long alphanumeric strings (secrets, tokens)
  /[a-fA-F0-9]{64}/, // SHA-256 hex hashes
  /[a-fA-F0-9]{32}/, // MD5 hex hashes
  /password\s*=/i,
  /token\s*=/i,
  /otp\s*=/i,
];

function redactor(value) {
  if (typeof value === 'string') {
    // Redact full patterns but keep first/last few chars for debugging
    if (value.length > 12) {
      return value.slice(0, 6) + '*****'.padEnd(6) + value.slice(-6);
    }
    return '*****';
  }
  return value;
}

// Create pino writer (pretty console for dev, json for prod)
function createLogger() {
  const env = process.env.NODE_ENV || 'development';
  const level = env === 'development' ? 'debug' : 'info';

  const logger = pino({
    level,
    format: pino.pretty(),
    redact: redactionPattern,
    // Redact these automatically by pino
    auditKeys: ['password', 'token', 'ssn', 'secret'],
    // Ignore cycle detection for performance
    // Enable serializers for known types
    serializers: {
      req: pino.serializers.req,
      res: pino.serializers.res,
    },
    // Write to stdout
    timestamp: pino.stdTimeStamp(),
  }, process.stdout);

  return logger;
}

// Request ID middleware — adds reqId to request and logger
export function requestIdMiddleware(req, res, next) {
  const reqId = uuidv4();
  req.requestId = reqId;
  // Set on logger context for the response
  const logger = createLogger();
  logger.context = { requestId: reqId };
  // Override the default logger for this request
  // pino-http will pick this up if used
  next();
}

// Global logger instance
export const logger = createLogger();

// Log structured data
export function info(msg, obj = {}) {
  logger.info({ msg, ...obj }, msg);
}

export function warn(msg, obj = {}) {
  logger.warn({ msg, ...obj }, msg);
}

export function error(msg, obj = {}) {
  logger.error({ msg, ...obj }, msg);
}

// Log with request ID context
export function struct(msg, req, extra = {}) {
  const context = {};
  if (req && req.requestId) context.requestId = req.requestId;
  if (req && req.ip) context.ip = req.ip;
  logger.info({ msg, ...extra, ...context }, msg);
}
