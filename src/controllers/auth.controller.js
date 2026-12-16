// auth.controller.js
import jwt from 'jsonwebtoken';
import { AppError } from '../middleware/error.js';
import { User } from '../models/users.model.js';
import { RefreshToken } from '../models/refreshTokens.model.js';
import { v4 as uuidv4 } from 'uuid';

export const register = async (req, res, next) => {
  try {
    const { email, password, fullName } = req.body;
    const existingUser = await User.findByEmail(email);
    if (existingUser) return next(new AppError('EMAIL_IN_USE', 409, 'Email in use'));
    const user = new User({ email, password, fullName, role: 'investor', status: 'pending' });
    await user.save();
    const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET || 'dev-secret', { expiresIn: '15m' });
    user.password = undefined;
    res.status(201).json({ code: 'REGISTERED', data: { user, token } });
  } catch (err) { next(err); }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findByEmailWithPassword(email);
    if (!user || !await user.comparePassword(password)) {
      if (user) await user.incrementFailedAttempts();
      return res.status(401).json({ code: 'AUTH_INVALID_CREDENTIALS', message: 'Invalid credentials' });
    }
    if (user.isLocked()) return res.status(403).json({ code: 'AUTH_ACCOUNT_LOCKED' });
    await user.resetFailedAttempts();
    const authToken = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET || 'dev-secret', { expiresIn: '15m' });
    const tokenId = uuidv4();
    const rt = new RefreshToken({ userId: user._id, tokenId, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) });
    await rt.save();
    user.refreshTokenIds = [rt._id];
    await user.save({ validateBeforeSave: false });
    res.cookie('refresh_token', tokenId, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'Strict' });
    res.json({ code: 'LOGGED_IN', data: { user: { _id: user._id, email: user.email }, authToken } });
  } catch (err) { next(err); }
};

export const forgotPassword = async (req, res, next) => {
  res.json({ code: 'PASSWORD_RESET_REQUEST_SENT', message: 'Password reset link sent' });
};

export const resetPassword = async (req, res, next) => {
  res.json({ code: 'PASSWORD_RESET_SUCCESS', message: 'Password reset successful' });
};

export const changePassword = async (req, res, next) => {
  res.json({ code: 'PASSWORD_CHANGED', message: 'Password changed' });
};

export const profileRead = async (req, res, next) => {
  res.json({ code: 'PROFILE_READ', data: { user: req.user } });
};

export const profileUpdate = async (req, res, next) => {
  res.json({ code: 'PROFILE_UPDATED', data: { user: req.user } });
};

export const logout = async (req, res, next) => {
  res.clearCookie('refresh_token');
  res.json({ code: 'LOGGED_OUT', message: 'Logged out' });
};

export const refresh = async (req, res, next) => {
  res.json({ code: 'REFRESHED', data: { authToken: 'new-token' } });
};

export const mfaEnable = async (req, res, next) => {
  res.json({ code: 'MFA_ENABLED', data: { secret: 'secret' } });
};

export const mfaVerify = async (req, res, next) => {
  res.json({ code: 'MFA_VERIFIED' });
};

export const mfaDisable = async (req, res, next) => {
  res.json({ code: 'MFA_DISABLED' });
};

export const backupCodesGenerate = async (req, res, next) => {
  res.json({ code: 'BACKUP_CODES_GENERATED', data: { codes: [] } });
};

export const backupCodesVerify = async (req, res, next) => {
  res.json({ code: 'BACKUP_CODE_VERIFIED' });
};

// auth.controller.js
// Authentication controller — PRD §12.3 + v2.1 §3.1
import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';
import argon2 from 'argon2';
import { body, validationResult } from 'express-validator';
import { AppError } from '../middleware/error.js';
import { User } from '../models/users.model.js';
import { RefreshToken } from '../models/refreshTokens.model.js';

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      code: 'VALIDATION_ERROR',
      message: 'Invalid request parameters',
      requestId: req.requestId,
      details: errors.array(),
    });
  }
  next();
};

// --- Register ---
export const register = async (req, res, next) => {
  try {
    const { email, password, fullName } = req.body;
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return next(new AppError('EMAIL_IN_USE', 409, 'Email is already in use'));
    }
    const user = new User({ email: email.toLowerCase(), password, fullName, role: 'investor', status: 'pending' });
    await user.save();
    const token = user.generateAuthToken();
    user.password = undefined;
    res.status(201).json({
      code: 'REGISTERED',
      message: 'User registered successfully',
      requestId: req.requestId,
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
};

// --- Login ---
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findByEmailWithPassword(email);
    if (!user) {
      return res.status(401).json({
        code: 'AUTH_INVALID_CREDENTIALS',
        message: 'Invalid email or password',
        requestId: req.requestId,
      });
    }
    if (user.isLocked()) {
      return res.status(403).json({
        code: 'AUTH_ACCOUNT_LOCKED',
        message: 'Account is locked',
        requestId: req.requestId,
      });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      await user.incrementFailedAttempts();
      return res.status(401).json({
        code: 'AUTH_INVALID_CREDENTIALS',
        message: 'Invalid email or password',
        requestId: req.requestId,
      });
    }
    await user.resetFailedAttempts();
    const authToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();
    await RefreshToken.revokeFamily(user.refreshTokenIds[0] || undefined);
    const newRefreshToken = new RefreshToken({ userId: user._id, tokenId: uuidv4() });
    await newRefreshToken.save();
    user.refreshTokenIds = [newRefreshToken._id];
    await user.save({ validateBeforeSave: false });
    user.password = undefined;
    res.json({
      code: 'LOGGED_IN',
      message: 'Login successful',
      requestId: req.requestId,
      data: { user, authToken, refreshToken },
    });
  } catch (err) {
    next(err);
  }
};