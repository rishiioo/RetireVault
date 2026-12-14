// feeSchedules.model.js
// Mongoose schema for fee schedules — PRD §12.3
// Fields traceable to: FR-FUND-*, feeSchedules

import mongoose from 'mongoose';
import { decimalAdd, decimalMultiply } from '../utils/decimal.js';

const { Schema } = mongoose;

const feeScheduleSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    // Fee version for effective-dating
    version: {
      type: String,
      required: true,
    },
    // Fee types and rates
    feeTypes: {
      // e.g. { withdrawal: { flat: 10, currency: 'USD' }, management: { percent: 0.02 } }
      type: Map,
      of: new Schema({
        type: {
          type: String,
          enum: ['flat', 'percent', 'variable'],
        },
        value: {
          type: Schema.Types.Mixed, // could be number, Decimal object, or string
        },
        currency: {
          type: String,
          default: 'USD',
        },
      }),
      default: {},
    },
    // Effective date
    effectiveFrom: {
      type: Date,
      default: Date.now,
    },
    // Until when effective (null = perpetual)
    effectiveUntil: {
      type: Date,
    },
    // Conditions for applicability
    applicableTo: {
      type: [String],
      enum: ['investor', 'admin', 'super_admin', 'all'],
      default: ['all'],
    },
    // Jurisdiction applicability
    applicableJurisdictions: {
      type: [String],
      default: [],
    },
    // Description
    description: {
      type: String,
      trim: true,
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
  }
);

// --- Static: get effective fee schedule ---
feeScheduleSchema.statics.getEffective = async function (userRole, jurisdictionCode = null) {
  const schedule = await this.findOne({
    version: 'default', // simplified - in production would use effective-dating logic
    $or: [
      { applicableTo: 'all' },
      { applicableTo: userRole },
    ],
    $or: [
      { applicableJurisdictions: [] },
      { applicableJurisdictions: jurisdictionCode },
    ],
  });
  return schedule;
};

// --- Static: calculate fee ---
feeScheduleSchema.statics.calculateFee = async function (feeType, amount, userRole, jurisdictionCode = null) {
  const schedule = await this.getEffective(userRole, jurisdictionCode);
  if (!schedule) return { fee: 0, currency: 'USD' };

  const feeTypes = schedule.feeTypes[feeType];
  if (!feeTypes) return { fee: 0, currency: 'USD' };

  let fee = 0;
  let currency = 'USD';

  if (feeTypes.type === 'flat') {
    fee = typeof feeTypes.value === 'number' ? feeTypes.value : parseFloat(feeTypes.value);
    currency = feeTypes.currency || 'USD';
  } else if (feeTypes.type === 'percent') {
    const percent = typeof feeTypes.value === 'number' ? feeTypes.value : parseFloat(feeTypes.value);
    fee = decimalMultiply(amount, percent / 100);
    currency = feeTypes.currency || 'USD';
  }

  return { fee, currency };
};

const FeeSchedule = mongoose.model('FeeSchedule', feeScheduleSchema);
export default FeeSchedule;