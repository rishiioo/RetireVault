// transactions.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const transactionSchema = new Schema({
  transactionGroupId: { type: String, required: true },
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  kind: { type: String, enum: ['cash', 'asset', 'fee', 'adjustment'], required: true },
  amountMinor: { type: Number, default: 0 },
  balanceAfterMinor: { type: Number, required: true },
  assetId: { type: Schema.Types.ObjectId, ref: 'Asset' },
  orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
  fundingRequestId: { type: Schema.Types.ObjectId, ref: 'FundingRequest' },
  quantityDecimal: { type: String, default: '0' },
  unitPriceMinor: { type: Number, default: 0 },
  feeMinor: { type: Number, default: 0 },
  idempotencyKey: { type: String, sparse: true },
  description: String,
}, { timestamps: { createdAt: true, updatedAt: false } });

// Enforce immutability pre-hook
transactionSchema.pre(['updateOne', 'findOneAndUpdate', 'deleteOne', 'findOneAndDelete', 'updateMany'], function () {
  throw new Error('Ledger entries are immutable. Updates and deletes are strictly prohibited.');
});

transactionSchema.index({ transactionGroupId: 1, createdAt: 1 });
transactionSchema.index({ accountId: 1, createdAt: -1 });

export const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;
