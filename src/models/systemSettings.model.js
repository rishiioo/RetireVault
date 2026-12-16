// systemSettings.model.js
// Mongoose schema for system settings — PRD §12.3
// Fields traceable to: FR-CFG-*, systemSettings

import mongoose from 'mongoose';

const { Schema } = mongoose;

const systemSettingsSchema = new Schema(
  {
    // Feature flags
    autoApproveOrders: {
      type: Boolean,
      default: false,
    },
    mfaRequiredForAdmins: {
      type: Boolean,
      default: true,
    },
    supportMessagesEnabled: {
      type: Boolean,
      default: false, // default: embedded in supportTickets
    },

    // Quote configuration
    quoteExpirySeconds: {
      type: Number,
      default: 60,
    },
    stalePriceThresholdPercent: {
      type: Number,
      default: 0.5, // 0.5% threshold
    },

    // FX configuration
    fxEnabled: {
      type: Boolean,
      default: false, // disabled by default
    },
    defaultBaseCurrency: {
      type: String,
      default: 'USD',
    },

    // Risk configuration
    slippageTolerancePercent: {
      type: Number,
      default: 0.5,
    },
    maxConcurrentOrders: {
      type: Number,
      default: 10,
    },

    // Timestamps
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// --- Static: get system settings ---
systemSettingsSchema.statics.getSettings = async function () {
  const settings = await this.findOne();
  return settings || {};
};

// --- Static: update system settings ---
systemSettingsSchema.statics.updateSettings = async function (updates) {
  const settings = await this.findOneAndUpdate({}, { $set: updates }, { new: true, upsert: true });
  return settings;
};

const SystemSettings = mongoose.model('SystemSettings', systemSettingsSchema);
export default SystemSettings;