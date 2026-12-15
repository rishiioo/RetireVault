// fundingRequests.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const fundingRequestSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
  type: { type: String, enum: ['deposit', 'withdrawal', 'rollover'], required: true },
  amountMinor: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  status: { type: String, enum: ['pending_review', 'approved', 'rejected', 'cancelled', 'processing', 'completed', 'failed'], default: 'pending_review' },
  providerReference: String,
  failureCode: String,
  failureReason: String,
  version: { type: Number, default: 0 },
}, { timestamps: true });

fundingRequestSchema.index({ userId: 1, status: 1 });
fundingRequestSchema.index({ type: 1, status: 1 });

export const FundingRequest = mongoose.model('FundingRequest', fundingRequestSchema);
export default FundingRequest;
