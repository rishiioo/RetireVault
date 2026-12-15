// accounts.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const accountSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  accountType: { type: String, enum: ['standard', 'ira', 'trust'], required: true },
  currency: { type: String, required: true }, // immutable
  status: { type: String, enum: ['pending', 'active', 'restricted', 'closure_pending', 'closed'], default: 'pending' },
  cashBalanceMinor: { type: Number, default: 0 },
  reservedCashMinor: { type: Number, default: 0 },
  version: { type: Number, default: 0 },
}, { timestamps: true });

accountSchema.index({ userId: 1, status: 1 });
accountSchema.index({ version: 1 });

export const Account = mongoose.model('Account', accountSchema);
export default Account;
