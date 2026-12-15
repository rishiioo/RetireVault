// holdings.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const holdingSchema = new Schema({
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
  assetId: { type: Schema.Types.ObjectId, ref: 'Asset', required: true },
  quantityDecimal: { type: String, default: '0' },
  reservedQuantityDecimal: { type: String, default: '0' },
  avgCostBasisMinor: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'locked'], default: 'active' },
  lastMovementAt: Date,
  version: { type: Number, default: 0 },
}, { timestamps: true });

holdingSchema.index({ accountId: 1, assetId: 1 }, { unique: true });
holdingSchema.index({ version: 1 });

export const Holding = mongoose.model('Holding', holdingSchema);
export default Holding;
