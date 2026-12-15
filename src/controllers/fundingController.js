// fundingController.js
import { fundingService } from '../services/fundingService.js';

export const depositRequest = async (req, res) => {
  const result = await fundingService.requestDeposit(req.body);
  res.json({ code: 'DEPOSIT_REQUESTED', data: result });
};

export const depositApprove = async (req, res) => {
  const result = await fundingService.approveFunding(req.params.id, req.user.id);
  res.json({ code: 'DEPOSIT_APPROVED', data: result });
};

export const depositComplete = async (req, res) => {
  const result = await fundingService.completeFunding(req.params.id);
  res.json({ code: 'DEPOSIT_COMPLETED', data: result });
};

export const withdrawalRequest = async (req, res) => {
  const result = await fundingService.requestWithdrawal(req.body);
  res.json({ code: 'WITHDRAWAL_REQUESTED', data: result });
};

export const withdrawalComplete = async (req, res) => {
  const result = await fundingService.completeWithdrawal(req.params.id);
  res.json({ code: 'WITHDRAWAL_COMPLETED', data: result });
};
