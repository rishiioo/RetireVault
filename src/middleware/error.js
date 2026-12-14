// error.js
// AppError class and global error handler for Express
// Single error format: { code, httpStatus, message, requestId, details? }

import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger.js';
import { stringifyForHash } from '../utils/canonicalJson.js';

/**
 * Application error class.
 * @param {string} code - Error code (e.g. INSUFFICIENT_FUNDS, VALIDATION_ERROR)
 * @param {number} httpStatus - HTTP status code
 * @param {string} message - Human-readable message
 * @param {object} details - Optional extra details
 */
export class AppError extends Error {
  constructor(code, httpStatus, message, details = {}) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.httpStatus = httpStatus;
    this.message = message;
    this.details = details;
    this.timestamp = new Date().toISOString();
    this.requestId = details.requestId || undefined;

    // Log the error (avoid leaking sensitive info)
    logger.error(
      {
        code: this.code,
        httpStatus: this.httpStatus,
        message: this.message,
        name: this.name,
        requestId: this.requestId,
        details: this.details,
      },
      `AppError: ${this.code}`
    );
  }
}

/**
 * Global error handler middleware.
 * Sends standardized error response: { code, message, requestId, details? }
 */
export function errorHandler(err, req, res, next) {
  const requestId = req.requestId || uuidv4();
  const code = err.code || 'INTERNAL_SERVER_ERROR';
  const httpStatus = err.httpStatus || 500;
  const message = err.message || 'Internal server error';

  // Determine if we should show details (not in production)
  const details = process.env.NODE_ENV !== 'production' && err.details
    ? err.details
    : undefined;

  // Log the error internally
  logger.error(
    {
      code,
      httpStatus,
      message,
      name: err.name,
      requestId,
      path: req.path,
      method: req.method,
    },
    `Error response: ${code}`
  );

  // Send standardized error response
  res.status(httpStatus).json({
    code,
    message,
    requestId,
    details,
  });
}

/** Generate a requestId for use in error details. */
export function generateRequestId() {
  return uuidv4();
}
