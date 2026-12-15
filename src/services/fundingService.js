// fundingService.js
import { AppError } from '../middleware/error.js';
import { FundingRequest } from '../models/fundingRequests.model.js';
import { Account } from '../models/accounts.model.js';
import { Transaction } from '../models/transactions.model.js';
import { auditService } from '../middleware/audit.middleware.js';
import mongoose from 'mongoose';

export const fundingService = {
  async requestDeposit({ userId, accountId, amountMinor, idempotencyKey }) {
    const request = new FundingRequest({ userId, accountId, type: 'deposit', amountMinor, status: 'pending_review' });
    await request.save();
    return request;
  },

  async approveFunding(requestId, reviewerId) {
    const request = await FundingRequest.findById(requestId);
    if (!request) throw new AppError('FUNDING_NOT_FOUND', 404, 'Funding request not found');
    if (request.status !== 'pending_review') throw new AppError('FUNDING_INVALID_STATE', 400, 'Invalid funding state');
    request.status = 'approved';
    await request.save();
    // Note: approval does NOT credit cash
    return request;
  },

  async completeFunding(requestId) {
    const request = await FundingRequest.findById(requestId);
    if (!request) throw new AppError('FUNDING_NOT_FOUND', 404, 'Funding request not found');
    if (request.status !== 'approved') throw new AppError('FUNDING_INVALID_STATE', 400, 'Cannot complete funding in current state');
    const account = await Account.findById(request.accountId);
    account.cashBalanceMinor += request.amountMinor;
    await account.save();
    request.status = 'completed';
    await request.save();
    // Post ledger entries
    await Transaction.create([
      {
        transactionGroupId: requestId.toString(),
        accountId: request.accountId,
        userId: request.userId,
        kind: 'cash',
        amountMinor: request.amountMinor,
        balanceAfterMinor: account.cashBalanceMinor,
        fundingRequestId: requestId,
        idempotencyKey: request._id.toString(),
        description: `Deposit completion ${request.amountMinor}`,
      }
    ]);
    return { status: 'completed' };
  },

  async requestWithdrawal({ userId, accountId, amountMinor, idempotencyKey }) {
    const account = await Account.findById(accountId);
    if (account.cashBalanceMinor - account.reservedCashMinor < amountMinor) {
      throw new AppError('INSUFFICIENT_AVAILABLE_CASH', 400, 'Insufficient available cash');
    }
    account.reservedCashMinor += amountMinor;
    await account.save();
    const request = new FundingRequest({ userId, accountId, type: 'withdrawal', amountMinor, status: 'pending_review' });
    await request.save();
    return request;
  },

  async completeWithdrawal(requestId) {
    const request = await FundingRequest.findById(requestId);
    if (!request) throw new AppError('FUNDING_NOT_FOUND', 404, 'Funding request not found');
    if (request.status !== 'approved') throw new AppError('FUNDING_INVALID_STATE', 400, 'Invalid funding state');
    const account = await Account.findById(request.accountId);
    account.reservedCashMinor -= request.amountMinor;
    account.cashBalanceMinor -= request.amountMinor;
    await account.save();
    request.status = 'completed';
    await request.save();
    return { status: 'completed' };
  },
};

export default fundingService;
