// documents.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const documentSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['id_card', 'passport', 'tax_form', 'statement', 'other'], required: true },
  storageKey: { type: String, required: true },
  checksum: { type: String, required: true }, // SHA-256
  mimeType: { type: String, required: true },
  sizeBytes: { type: Number, required: true },
  verified: { type: Boolean, default: false },
  uploadedAt: { type: Date, default: Date.now },
}, { timestamps: true });

documentSchema.index({ userId: 1, type: 1 });
documentSchema.index({ uploadedAt: -1 });

export const Document = mongoose.model('Document', documentSchema);
export default Document;
