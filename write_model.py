#!/usr/bin/env python3
import os

content = '''// users.model.js
// Mongoose schema for users — PRD §12.3 + v2.1 §3.1
// Fields traceable to: FR-AUTH-*, TC-AUTH-*, FR-AUD-*

import mongoose from `mongoose`;
import bcrypt from `bcrypt`;

const { Schema } = mongoose;

const USER_ROLES = [`investor`, `admin`, `super_admin`];
const USER_STATUS = [`pending`, `active`, `restricted`, `closed`];

const userSchema = new Schema({
  email: {
    type: String,
    required: [true, `Email is required`],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    select: false,
  },
  passwordChangedAt: Date,

  fullName: {
    type: String,
    trim: true,
    maxLength: [100, `Full name cannot exceed 100 characters`],
  },
  phone: {
    type: String,
    trim: true,
    sparse: true,
  },

  role: {
    type: String,
    enum: { values: USER_ROLES, message: `Invalid role` },
    default: `investor`,
  },
  status: {
    type: String,
    enum: { values: USER_STATUS, message: `Invalid status` },
    default: `pending`,
  },

  kycStatus: {
    type: String,
    enum: [`pending`, `approved`, `rejected`, `underage`, `incomplete`],
    default: `pending`,
  },

  mfaSecret: {
    type: String,
    sparse: true,
  },
  mfaEnabled: {
    type: Boolean,
    default: false,
  },
  mfaLockedUntil: Date,

  failedLoginAttempts: {
    type: Number,
    default: 0,
  },
  lockUntil: Date,

  refreshTokenIds: [{
    type: Schema.Types.ObjectId,
    ref: `RefreshToken`,
  }],

  backupCodes: {
    type: [String],
    default: [],
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// --- Pre-save: hash password ---
userSchema.pre(`save`, async function (next) {
  if (!this.isModified(`password`)) return next();
  try {
    const hash = await bcrypt.hash(this.password, 12);
    this.password = hash;
    next();
  } catch (err) {
    return next(err);
  }
});

// --- Method: compare password ---
userSchema.methods.comparePassword = async function (candidatePassword) {
  try {
    const match = await bcrypt.compare(candidatePassword, this.password);
    return match;
  } catch (err) {
    throw new Error(`Password comparison failed`);
  }
};

// --- Static: find by email ---
userSchema.statics.findByEmail = function (email) {
  return this.findOne({ email: email.toLowerCase() });
};

// --- Static: find by id with password ---
userSchema.statics.findByIdWithPassword = function (id) {
  return this.findById(id).select(`+password`);
};

// --- Static: check lockout ---
userSchema.statics.isLocked = function (id) {
  return this.findById(id).select(`+failedLoginAttempts +lockUntil`);
};

// --- Method: increment failed login attempts ---
userSchema.methods.incrementFailedAttempts = async function () {
  this.failedLoginAttempts += 1;
  if (this.failedLoginAttempts >= 5) {
    this.lockUntil = new Date(Date.now() + 30 * 60 * 1000);
  }
  await this.save({ validateBeforeSave: false });
};

// --- Method: reset failed login attempts ---
userSchema.methods.resetFailedAttempts = async function () {
  this.failedLoginAttempts = 0;
  this.lockUntil = undefined;
  await this.save({ validateBeforeSave: false });
};

// --- Indexes ---
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1, status: 1 });
userSchema.index({ mfaSecret: 1 }, { sparse: true });

const User = mongoose.model(`User`, userSchema);
export default User;
'''

# Handle Windows path
dst = `d:/RetireVault/server/src/models/users.model.js`
os.makedirs(os.path.dirname(dst), exist_ok=True)
with open(dst, `w`) as f:
    f.write(content)
print(`Written users model successfully to ${dst}`)