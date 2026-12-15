// priceHistory.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const priceHistorySchema = new Schema({
  assetId: { type: Schema.Types.ObjectId, ref: 'Asset', required: true },
  currency: { type: String, default: 'USD' },
  priceMinor: { type: Number, required: true },
  fetchedAt: { type: Date, default: Date.now },
  source: { type: String, required: true },
  providerReference: String,
  validationStatus: { type: String, enum: ['valid', 'stale', 'implausible'], default: 'valid' },
  staleAfter: Date,
}, { timestamps: { createdAt: true, updatedAt: false } });

priceHistorySchema.index({ assetId: 1, fetchedAt: -1 });

export const PriceHistory = mongoose.model('PriceHistory', priceHistorySchema);
export default PriceHistory;
