// kycController.js
import { kycService } from '../services/kycService.js';

export const submitKYC = async (req, res) => {
  const result = await kycService.submit(req.user.id, req.body);
  res.json({ code: 'KYC_SUBMITTED', data: result });
};

export const approveKYC = async (req, res) => {
  await kycService.approve(req.params.userId, req.user.id, req.body.reason);
  res.json({ code: 'KYC_APPROVED' });
};

export const rejectKYC = async (req, res) => {
  await kycService.reject(req.params.userId, req.user.id, req.body.reason);
  res.json({ code: 'KYC_REJECTED' });
};

export const getKYCStatus = async (req, res) => {
  const status = await kycService.getStatus(req.params.userId || req.user.id);
  res.json({ code: 'KYC_STATUS', data: status });
};
