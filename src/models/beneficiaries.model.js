// beneficiaries.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const beneficiarySchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  fullName: { type: String, required: true },
  relationship: String,
  sharePercent: { type: Number, required: true, min: 1, max: 100 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });

beneficiarySchema.index({ userId: 1, status: 1 });

export const Beneficiary = mongoose.model('Beneficiary', beneficiarySchema);
export default Beneficiary;
