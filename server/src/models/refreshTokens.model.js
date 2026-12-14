// refreshTokens.model.js
// Mongoose schema for refresh tokens — PRD §12.3 + v2.1 §3.1
// Fields traceable to: TC-AUTH-*, FR-AUTH-*, FR-SEC-*

import mongoose from 'mongoose';

const { Schema } = mongoose;

const refreshTokenSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tokenId: {
      type: String,
      // Opaque random token; never stored as JWT payload
      unique: true,
      sparse: true,
    },
    // Rotation fields
    tokenIdRevokedAt: Date,
    replacedByTokenId: {
      type: Schema.Types.ObjectId,
      ref: 'RefreshToken',
    },
    lastUsedAt: Date,
    revokedReason: {
      type: String,
      enum: ['logout', 'mfa_rotation', 'session_expired', 'admin_revoke'],
    },

    // TTL managed by MongoDB — auto-delete after expiry
    expiresAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// --- Indexes ---
refreshTokenSchema.index({ tokenId: 1 }, { unique: true, sparse: true });
refreshTokenSchema.index({ userId: 1, expiresAt: 1 });
refreshTokenSchema.index({ lastUsedAt: 1 });
refreshTokenSchema.index({ expiresAt: 1 }); // TTL index

// --- Method: check if token is valid (not revoked/expired) ---
refreshTokenSchema.methods.isValid = function () {
  return !this.tokenIdRevokedAt && (!this.expiresAt || new Date() < this.expiresAt);
};

// --- Static: find valid token by tokenId ---
refreshTokenSchema.statics.findValidByTokenId = function (tokenId) {
  return this.findOne({
    tokenId,
    tokenIdRevokedAt: undefined,
    expiresAt: { $gt: new Date() },
  });
};

// --- Static: revoke token family ---
refreshTokenSchema.statics.revokeFamily = async function (tokenId) {
  if (!tokenId) return;
  await this.updateMany({ tokenId }, {
    tokenIdRevokedAt: new Date(),
    revokedReason: 'session_expired',
  });
};

// --- Static: rotate refresh token ---
refreshTokenSchema.statics.rotate = async function (oldTokenId, userId) {
  await this.revokeFamily(oldTokenId);
  const newToken = new this({
    userId,
    tokenId: require('crypto').randomBytes(32).toString('hex'),
    replacedByTokenId: oldTokenId,
  }).save();
  return newToken;
};

const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);
export default RefreshToken;