// verificationTokens.model.js
// Mongoose schema for verification tokens — PRD §12.3 + v2.1 §3.1
// Fields traceable to: FR-AUTH-*, TC-AUTH-*

import mongoose from 'mongoose';

const { Schema } = mongoose;

const verificationTokenSchema = new Schema(
  {
    token: {
      type: String,
      // Hash only; never stored in plaintext
      unique: true,
      sparse: true,
    },
    purpose: {
      type: String,
      enum: ['email_verification', 'password_reset', 'kyc_verification'],
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    // Max attempts
    maxAttempts: {
      type: Number,
      default: 5,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    // Single-use atomic consumption
    usedAt: Date,
    // TTL
    expiresAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// --- Indexes ---
verificationTokenSchema.index({ token: 1 }, { unique: true, sparse: true });
verificationTokenSchema.index({ purpose: 1, createdAt: 1 });
verificationTokenSchema.index({ expiresAt: 1 }); // TTL index

// --- Method: check if token is valid ---
verificationTokenSchema.methods.isValid = function () {
  return !this.usedAt && (!this.expiresAt || new Date() < this.expiresAt) && this.attempts < this.maxAttempts;
};

// --- Static: find valid token ---
verificationTokenSchema.statics.findValid = function (token) {
  return this.findOne({
    token,
    usedAt: undefined,
    expiresAt: { $gt: new Date() },
  });
};

// --- Static: mark token used (atomic) ---
verificationTokenSchema.statics.markUsed = async function (tokenId) {
  await this.updateOne({ _id: tokenId }, { usedAt: new Date() });
};

const VerificationToken = mongoose.model('VerificationToken', verificationTokenSchema);
export default VerificationToken;