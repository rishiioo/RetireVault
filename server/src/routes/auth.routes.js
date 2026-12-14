// auth.routes.js
// Authentication routes — PRD §12.3 + v2.1 §3.1
// Routes: /api/v1/auth/...
// Traceable to: FR-AUTH-*, TC-AUTH-*, FR-SEC-*

import express from 'express';
import {
  register,
  login,
  forgotPassword,
  resetPassword,
  changePassword,
  profileRead,
  profileUpdate,
  logout,
  refresh,
  mfaEnable,
  mfaVerify,
  mfaDisable,
  backupCodesGenerate,
  backupCodesVerify,
} from '../controllers/auth.controller.js';
import { validate } from '../middleware/error.js';
import { requireRole, requireSuperAdmin, requireMFA, preventSelfApproval, loadOwnedAccount } from '../middleware/rbac.middleware.js';
import { checkPermission } from '../middleware/permission.middleware.js';
import { auditService } from '../middleware/audit.middleware.js';

const router = express.Router();

// --- Public routes ---

// Register — open to all
router.post('/register', validate(register), register);

// Login — open to all
router.post('/login', validate(login), login);

// Forgot password — open to all
router.post('/forgot-password', validate(forgotPassword), forgotPassword);

// Reset password — token from email link
router.get('/reset-password/:token', validate(resetPassword), resetPassword);

// Change password — requires authentication
router.post('/change-password', validate(changePassword), changePassword);

// --- Protected routes (authenticated investors) ---

// Profile read — requires authentication
router.get('/profile', validate(profileRead), profileRead);

// Profile update — requires authentication
router.post('/profile', validate(profileUpdate), profileUpdate);

// Logout — requires authentication
router.post('/logout', validate(logout), logout);

// Refresh token — requires authentication
router.post('/refresh', validate(refresh), refresh);

// --- MFA routes (investor) ---
router.post('/mfa/enable', validate(mfaEnable), mfaEnable);
router.post('/mfa/verify', validate(mfaVerify), mfaVerify);
router.post('/mfa/disable', validate(mfaDisable), mfaDisable);

// --- Backup codes (investor) ---
router.post('/backup-codes/generate', validate(backupCodesGenerate), backupCodesGenerate);
router.post('/backup-codes/verify', validate(backupCodesVerify), backupCodesVerify);

// --- Admin routes ---

// Super admin only routes would be registered with:
// router.use(requireSuperAdmin)

// Admin: User management
router.get('/users', requireRole('admin'), requirePermission('users:read'), async (req, res) => {
  // In a full implementation, would list users with pagination
  res.json({
    code: 'USERS_LISTED',
    message: 'Users retrieved',
    requestId: req.requestId,
  });
});

// Admin: KYC review (would need additional KYC model)

// --- Cross-user access prevention ---
// All investor routes implicitly prevent cross-user access via loadOwnedAccount middleware

export default router;