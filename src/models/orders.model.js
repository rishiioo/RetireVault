// orders.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const orderSchema = new Schema({
  orderId: { type: String, required: true, unique: true },
  quoteId: { type: String, ref: 'OrderQuote', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
  status: { type: String, enum: ['created', 'pending_approval', 'approved', 'rejected', 'cancelled', 'executing', 'executed', 'failed'], default: 'created' },
  reservationStatus: { type: String, enum: ['none', 'reserved', 'released', 'consumed'], default: 'none' },
  reservedCashMinor: { type: Number, default: 0 },
  reservedQuantityDecimal: { type: String, default: '0' },
  executedQuantityDecimal: { type: String, default: '0' },
  executionReference: String,
  failureCode: String,
  failureReason: String,
  version: { type: Number, default: 0 },
}, { timestamps: true });

orderSchema.index({ orderId: 1 }, { unique: true });
orderSchema.index({ userId: 1, status: 1, createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);
export default Order;
