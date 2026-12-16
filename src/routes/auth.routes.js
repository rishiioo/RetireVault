// auth.routes.js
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

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/change-password', changePassword);
router.get('/profile', profileRead);
router.post('/profile', profileUpdate);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.post('/mfa/enable', mfaEnable);
router.post('/mfa/verify', mfaVerify);
router.post('/mfa/disable', mfaDisable);
router.post('/backup-codes/generate', backupCodesGenerate);
router.post('/backup-codes/verify', backupCodesVerify);

export default router;