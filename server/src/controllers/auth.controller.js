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