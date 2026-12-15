// kycService.js
import { AppError } from '../middleware/error.js';
import { KYCRecord } from '../models/kycRecords.model.js';
import { User } from '../models/users.model.js';
import { auditService } from '../middleware/audit.middleware.js';

export const kycService = {
  async submit(userId, data) {
    const record = await KYCRecord.findOne({ userId });
    if (record && record.lockState.status === 'locked') {
      throw new AppError('KYC_LOCKED', 400, 'KYC record is locked');
    }
    await KYCRecord.findOneAndUpdate(
      { userId },
      { status: 'submitted', submittedAt: new Date(), lockState: { status: 'locked' }, encryptedData: data },
      { upsert: true, new: true }
    );
    return { status: 'submitted' };
  },

  async approve(userId, reviewerId, reason) {
    await KYCRecord.findOneAndUpdate(
      { userId },
      { status: 'approved', reviewedAt: new Date(), reviewedBy: reviewerId, lockState: { status: 'unlocked' } }
    );
    await auditService.append(null, { actor: reviewerId, action: 'KYC_APPROVE', entityType: 'KYCRecord', entityId: userId, reason });
  },

  async reject(userId, reviewerId, reason) {
    await KYCRecord.findOneAndUpdate(
      { userId },
      { status: 'rejected', reviewedAt: new Date(), reviewedBy: reviewerId, rejectionReason: reason }
    );
    await auditService.append(null, { actor: reviewerId, action: 'KYC_REJECT', entityType: 'KYCRecord', entityId: userId, reason });
  },

  async getStatus(userId) {
    const record = await KYCRecord.findOne({ userId });
    return record || { status: 'not_started' };
  },
};

export default kycService;
