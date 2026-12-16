// jurisdictionConfigs.model.js
// Mongoose schema for jurisdiction configs — PRD §12.3
// Fields traceable to: FR-CFG-*, jurisdictionConfigs

import mongoose from 'mongoose';

const { Schema } = mongoose;

const jurisdictionConfigSchema = new Schema(
  {
    countryCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    countryName: {
      type: String,
      required: true,
      trim: true,
    },
    // Supported asset classes for this jurisdiction
    supportedAssetClasses: {
      type: [String],
      enum: ['gold', 'venture', 'digital'],
      default: ['digital'],
    },
    // Fee schedule reference
    defaultFeeSchedule: {
      type: Schema.Types.ObjectId,
      ref: 'FeeSchedule',
    },
    // KYC requirements
    kycRequirements: {
      type: String,
      enum: ['full', 'simplified', 'none'],
      default: 'simplified',
    },
    // jurisdictional restrictions
    restrictedAssets: {
      type: [String],
      default: [],
    },
    // Active status
    isActive: {
      type: Boolean,
      default: true,
    },
    // Timestamps
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    // Ensure unique country code
    indexes: [{ countryCode: 1 }, { unique: true }],
  }
);

// --- Static: get by country code ---
jurisdictionConfigSchema.statics.getByCountryCode = function (countryCode) {
  return this.findOne({ countryCode: countryCode.toUpperCase() });
};

// --- Static: list active jurisdictions ---
jurisdictionConfigSchema.statics.listActive = function () {
  return this.find({ isActive: true });
};

// --- Static: update active status ---
jurisdictionConfigSchema.statics.toggleActive = function (countryCode) {
  return this.findOneAndUpdate(
    { countryCode: countryCode.toUpperCase() },
    { $isActive: false },
    { new: true }
  );
};

const JurisdictionConfig = mongoose.model('JurisdictionConfig', jurisdictionConfigSchema);
export default JurisdictionConfig;