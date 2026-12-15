// kycRecords.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const kycRecordSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'underage', 'incomplete', 'submitted'], default: 'pending' },
  submittedAt: Date,
  reviewedAt: Date,
  reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: String,
  lockState: {
    status: { type: String, enum: ['unlocked', 'locked'], default: 'unlocked' },
    lockedAt: Date,
  },
  // Sensitive PII encrypted at rest
  encryptedData: { type: String },
  encryptionKeyVersion: { type: Number, default: 1 },
}, { timestamps: true });

kycRecordSchema.index({ userId: 1 }, { unique: true, sparse: true });
kycRecordSchema.index({ status: 1, submittedAt: -1 });

export const KYCRecord = mongoose.model('KYCRecord', kycRecordSchema);
export default KYCRecord;
