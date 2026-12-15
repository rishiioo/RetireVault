// portfolioSnapshots.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const portfolioSnapshotSchema = new Schema({
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
  snapshotAt: { type: Date, required: true },
  totalValueMinor: { type: Number, required: true },
  cashBalanceMinor: { type: Number, default: 0 },
  reservedCashMinor: { type: Number, default: 0 },
  costBasisMinor: { type: Number, default: 0 },
  valuationStatus: { type: String, enum: ['valid', 'partial', 'unavailable'], default: 'valid' },
}, { timestamps: true });

portfolioSnapshotSchema.index({ accountId: 1, snapshotAt: 1 }, { unique: true });

export const PortfolioSnapshot = mongoose.model('PortfolioSnapshot', portfolioSnapshotSchema);
export default PortfolioSnapshot;
