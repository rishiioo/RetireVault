// rbac.middleware.js
// Role-Based Access Control middleware — PRD §7
// Data-driven permission matrix, server is the authority
// Traceable to: FR-SEC-*, TC-SEC-*

import { requireRole } from './permission.middleware.js';
import { requirePermission } from './permission.middleware.js';

// --- Role middleware ---
// Shortcut: requireRole('admin') etc.
export const requireRole = (role) => {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({
        code: 'AUTH_FORBIDDEN',
        message: `Role ${role} required`,
        requestId: req.requestId,
      });
    }
    next();
  };
};

// --- Super admin middleware ---
export const requireSuperAdmin = (req, res, next) => {
  if (req.user.role !== 'super_admin') {
    return res.status(403).json({
      code: 'AUTH_FORBIDDEN',
      message: 'Super admin role required',
      requestId: req.requestId,
    });
  }
  next();
};

// --- Permission middleware ---
// Uses data-driven permission matrix
// Syntax: requirePermission('action:resource') e.g. 'orders:read', 'orders:execute'
export const requirePermission = (permission) => {
  return async (req, res, next) => {
    try {
      const permissions = req.user.permissions || [];
      const hasPermission = permissions.includes(permission);

      if (!hasPermission) {
        return res.status(403).json({
          code: 'AUTH_FORBIDDEN',
          message: `Permission ${permission} required`,
          requestId: req.requestId,
        });
      }
      next();
    } catch (err) {
      next(err);
    }
  };
};

// --- Ownership middleware ---
// Resolves resources by {_id, userId: req.user.id}
// Never trusts client-supplied owner
export const loadOwnedAccount = async (req, res, next) => {
  try {
    const { accountId } = req.params;
    const account = await Account.findOne({
      _id: accountId,
      userId: req.user.id,
    }).lean();

    if (!account) {
      return res.status(404).json({
        code: 'NOT_FOUND',
        message: 'Account not found or access denied',
        requestId: req.requestId,
      });
    }

    req.ownedAccount = account;
    next();
  } catch (err) {
    next(err);
  }
};

export const loadOwnedOrder = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOne({
      _id: orderId,
      userId: req.user.id,
    }).lean();

    if (!order) {
      return res.status(404).json({
        code: 'NOT_FOUND',
        message: 'Order not found or access denied',
        requestId: req.requestId,
      });
    }

    req.ownedOrder = order;
    next();
  } catch (err) {
    next(err);
  }
};

export const loadOwnedHolding = async (req, res, next) => {
  try {
    const { holdingId } = req.params;
    const holding = await Holding.findOne({
      _id: holdingId,
      accountId: req.ownedAccount._id,
    }).lean();

    if (!holding) {
      return res.status(404).json({
        code: 'NOT_FOUND',
        message: 'Holding not found or access denied',
        requestId: req.requestId,
      });
    }

    req.ownedHolding = holding;
    next();
  } catch (err) {
    next(err);
  }
};

// --- Cross-user access prevention ---
// Middleware to ensure user can only access their own resources
export const preventCrossUserAccess = (req, res, next) => {
  // This is enforced by the loadOwned* middleware above
  // but as a generic fallback for routes without specific loaders
  const resourceUserId = req.params.userId || req.body.userId;

  if (resourceUserId && resourceUserId !== req.user.id) {
    return res.status(403).json({
      code: 'AUTH_FORBIDDEN',
      message: 'Cross-user access denied',
      requestId: req.requestId,
    });
  }
  next();
};

// --- MFA required for admin actions ---
export const requireMFA = (req, res, next) => {
  if (!req.user.mfaEnabled) {
    return res.status(403).json({
      code: 'MFA_REQUIRED',
      message: 'MFA is required for this action',
      requestId: req.requestId,
    });
  }
  next();
};

// --- AUTH_SELF_APPROVAL prevention ---
// Prevents admin from approving their own activity
export const preventSelfApproval = (actionUserId, actorUserId) => {
  if (actionUserId === actorUserId) {
    return new Error('AUTH_SELF_APPROVAL: Admin cannot approve their own activity');
  }
  return null;
};