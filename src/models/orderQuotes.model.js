// orderQuotes.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const orderQuoteSchema = new Schema({
  quoteId: { type: String, required: true, unique: true },
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  assetId: { type: Schema.Types.ObjectId, ref: 'Asset', required: true },
  side: { type: String, enum: ['buy', 'sell'], required: true },
  quantityDecimal: { type: String, required: true },
  unitPriceMinor: { type: Number, required: true },
  feeMinor: { type: Number, required: true },
  totalMinor: { type: Number, required: true },
  grossMinor: { type: Number, required: true },
  expiresAt: { type: Date, required: true },
  usedAt: Date,
  requestHash: String,
  idempotencyKey: String,
}, { timestamps: true });

orderQuoteSchema.index({ quoteId: 1 }, { unique: true });
orderQuoteSchema.index({ userId: 1, expiresAt: 1 });
orderQuoteSchema.index({ usedAt: 1 });

export const OrderQuote = mongoose.model('OrderQuote', orderQuoteSchema);
export default OrderQuote;
