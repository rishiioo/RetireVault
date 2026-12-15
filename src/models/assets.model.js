// assets.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const assetSchema = new Schema({
  symbol: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true },
  assetClass: { type: String, enum: ['gold', 'venture', 'digital'], required: true },
  status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
  currentValuationMinor: { type: Number, default: 0 },
  valuationDate: Date,
  illiquid: { type: Boolean, default: false },
  decimals: { type: Number, default: 8 },
}, { timestamps: true });

assetSchema.index({ symbol: 1 }, { unique: true });
assetSchema.index({ assetClass: 1, status: 1 });

export const Asset = mongoose.model('Asset', assetSchema);
export default Asset;
