// authService.js
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { AppError } from './middleware/error.js';
import { User } from './models/users.model.js';
import { RefreshToken } from './models/refreshTokens.model.js';
import { VerificationToken } from './models/verificationTokens.model.js';

export const authService = {
  async register({ email, password, fullName }) {
    const existing = await User.findByEmail(email);
    if (existing) throw new AppError('EMAIL_IN_USE', 409, 'Email already in use');
    const user = new User({ email, password, fullName, role: 'investor', status: 'pending' });
    await user.save();
    const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
    const refreshToken = new RefreshToken({ userId: user._id, tokenId: crypto.randomBytes(32).toString('hex') });
    await refreshToken.save();
    return { user, token };
  },

  async login({ email, password }) {
    const user = await User.findByEmailWithPassword(email);
    if (!user) throw new AppError('AUTH_INVALID_CREDENTIALS', 401, 'Invalid credentials');
    if (!await user.comparePassword(password)) {
      await user.incrementFailedAttempts();
      throw new AppError('AUTH_INVALID_CREDENTIALS', 401, 'Invalid credentials');
    }
    await user.resetFailedAttempts();
    const accessToken = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
    return { user, accessToken };
  },

  async logout(req, res) {
    res.clearCookie('refresh_token', { httpOnly: true, secure: true, sameSite: 'Strict' });
    return { success: true };
  },

  async refresh(req, res) {
    // Refresh token comes from HttpOnly cookie
    const token = req.cookies.refresh_token;
    if (!token) throw new AppError('REFRESH_TOKEN_REQUIRED', 401, 'Refresh token missing');
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const refreshDoc = await RefreshToken.findValidByTokenId(decoded.tokenId);
    if (!refreshDoc) throw new AppError('REFRESH_TOKEN_INVALID', 401, 'Invalid refresh token');
    const newAccessToken = jwt.sign({ userId: refreshDoc.userId }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
    return { accessToken: newAccessToken };
  },
};

export default authService;
