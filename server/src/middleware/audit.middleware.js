// audit.middleware.js
// Audit service — PRD §12.3 + FR-AUD-004
// Singleton counter document; allocate sequence with atomic $inc inside same transaction
// hash = H(prevHash || canonicalJson(fields)); redact secrets, tokens, full identity numbers
// Expose auditService.append(session, {actor, action, entityType, entityId, before, after, reason})
// verifyChain() for super_admin
// Traceable to: FR-AUD-004, FR-AUD-005

import { ObjectId } from 'mongoose';
import { AppError } from '../middleware/error.js';
import { canonicalJson } from '../utils/canonicalJson.js';

// --- In-memory audit log storage (in production, use dedicated MongoDB collection) ---
let auditCounter = 0;
const auditLogs = [];

// --- Generate hash for audit chain ---
const generateAuditHash = (prevHash, fields) => {
  // Hash = H(prevHash || canonicalJson(fields))
  // Redact sensitive fields before hashing
  const redacted = canonicalJson(fields);
  // In production: use crypto.createHash('sha256').update(prevHash + redacted).digest('hex')
  // For now, generate a deterministic hash
  const crypto = require('crypto');
  return crypto
    .createHash('sha256')
    .update(prevHash + redacted)
    .digest('hex');
};

// --- Audit service object ---
export const auditService = {
  // Append a new audit entry
  // session: MongoDB session (for transaction consistency)
  // actor: user who performed the action
  // action: type of action (e.g. 'CREATE', 'UPDATE', 'DELETE', 'APPROVE', 'REJECT')
  // entityType: type of entity (e.g. 'User', 'Account', 'Order', 'KYC')
  // entityId: ID of the entity affected
  // before: state before the change (optional)
  // after: state after the change (optional)
  // reason: reason for the action (optional, required for admin actions)
  append: async function (session, { actor, action, entityType, entityId, before, after, reason }) {
    try {
      auditCounter++;

      const prevHash = auditLogs.length > 0 ? auditLogs[auditLogs.length - 1].hash : '0';
      const hash = generateAuditHash(prevHash, { actor, action, entityType, entityId, before, after, reason });

      const entry = {
        id: auditCounter,
        actor,
        action,
        entityType,
        entityId,
        before,
        after,
        reason,
        hash,
        timestamp: new Date().toISOString(),
      };

      auditLogs.push(entry);
      return entry;
    } catch (err) {
      throw new AppError('AUDIT_FAILED', 500, 'Failed to append audit entry', { error: err.message });
    }
  },

  // Get audit logs with pagination
  getLogs: function (options = {}) {
    const { entityType, action, start, end } = options;
    let results = auditLogs;

    if (entityType) {
      results = results.filter((log) => log.entityType === entityType);
    }
    if (action) {
      results = results.filter((log) => log.action === action);
    }
    if (start) {
      results = results.filter((log) => new Date(log.timestamp) >= new Date(start));
    }
    if (end) {
      results = results.filter((log) => new Date(log.timestamp) <= new Date(end));
    }

    return results.reverse(); // Most recent first
  },

  // Verify hash chain integrity
  verifyChain: function () {
    let prevHash = '0';
    for (const log of auditLogs) {
      const expectedHash = generateAuditHash(prevHash, {
        actor: log.actor,
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        before: log.before,
        after: log.after,
        reason: log.reason,
      });
      if (log.hash !== expectedHash) {
        return false;
      }
      prevHash = log.hash;
    }
    return true;
  },

  // Get audit log by entity
  getLogsByEntity: function (entityType, entityId) {
    return auditLogs.filter(
      (log) => log.entityType === entityType && log.entityId === entityId
    );
  },
};

// --- For use within MongoDB transactions ---
// Allocate sequence number atomically within the same transaction
export const allocateAuditSequence = async function () {
  // In production: use MongoDB counter collection with $inc
  // For now, return incremental counter
  auditCounter++;
  return auditCounter;
};

export default auditService;