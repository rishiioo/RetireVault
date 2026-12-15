// exchangeRates.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const exchangeRateSchema = new Schema({
  rateId: { type: String, required: true, unique: true },
  baseCurrency: { type: String, required: true },
  counterCurrency: { type: String, required: true },
  rateDecimal: { type: String, required: true },
  fetchedAt: { type: Date, default: Date.now },
  validUntil: { type: Date },
  status: { type: String, enum: ['valid', 'expired'], default: 'valid' },
}, { timestamps: { createdAt: true, updatedAt: false } });

exchangeRateSchema.index({ rateId: 1 }, { unique: true });
exchangeRateSchema.index({ baseCurrency: 1, counterCurrency: 1, fetchedAt: -1 });
exchangeRateSchema.index({ validUntil: 1 }, { expireAfterSeconds: 0 });

export const ExchangeRate = mongoose.model('ExchangeRate', exchangeRateSchema);
export default ExchangeRate;
