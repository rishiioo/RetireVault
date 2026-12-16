// fundingService.js
import { AppError } from '../middleware/error.js';
import { FundingRequest } from '../models/fundingRequests.model.js';
import { Account } from '../models/accounts.model.js';
import { Transaction } from '../models/transactions.model.js';
import { auditService } from '../middleware/audit.middleware.js';
import { withTransaction } from '../lib/mongodb.js';

export const fundingService = {
  async requestDeposit({ userId, accountId, amountMinor, idempotencyKey }) {
    return await withTransaction(async ({ session }) => {
      const request = new FundingRequest({
        userId,
        accountId,
        type: 'deposit',
        amountMinor,
        status: 'pending_review',
        idempotencyKey,
      });
      await request.save({ session });
      return request;
    });
  },

  async approveFunding(requestId, reviewerId) {
    return await withTransaction(async ({ session }) => {
      const request = await FundingRequest.findOneAndUpdate(
        { _id: requestId, status: 'pending_review' },
        { status: 'approved' },
        { session, new: true }
      );
      if (!request) throw new AppError('FUNDING_INVALID_STATE', 400, 'Funding request not found or not in pending_review');

      await auditService.append(session, {
        actor: reviewerId,
        action: 'FUNDING_APPROVE',
        entityType: 'FundingRequest',
        entityId: requestId,
      });
      return request;
    });
  },

  async completeFunding(requestId) {
    return await withTransaction(async ({ session }) => {
      const request = await FundingRequest.findOneAndUpdate(
        { _id: requestId, status: 'approved' },
        { status: 'completed' },
        { session, new: true }
      );
      if (!request) throw new AppError('FUNDING_INVALID_STATE', 400, 'Funding request not found or not approved');

      const account = await Account.findOneAndUpdate(
        { _id: request.accountId },
        { $inc: { cashBalanceMinor: request.amountMinor } },
        { session, new: true }
      );

      await Transaction.create([{
        transactionGroupId: requestId.toString(),
        accountId: account._id,
        userId: request.userId,
        kind: 'cash',
        amountMinor: request.amountMinor,
        balanceAfterMinor: account.cashBalanceMinor,
        fundingRequestId: requestId,
        description: `Deposit completion: ${request.amountMinor}`,
      }], { session });

      return request;
    });
  },

  async requestWithdrawal({ userId, accountId, amountMinor, idempotencyKey }) {
    return await withTransaction(async ({ session }) => {
      const account = await Account.findOneAndUpdate(
        { _id: accountId, userId, cashBalanceMinor: { $gte: amountMinor } },
        { $inc: { reservedCashMinor: amountMinor } },
        { session, new: true }
      );
      if (!account) throw new AppError('INSUFFICIENT_AVAILABLE_CASH', 400, 'Insufficient available cash');

      const request = new FundingRequest({
        userId,
        accountId,
        type: 'withdrawal',
        amountMinor,
        status: 'pending_review',
        idempotencyKey,
      });
      await request.save({ session });
      return request;
    });
  },

  async completeWithdrawal(requestId) {
    return await withTransaction(async ({ session }) => {
      const request = await FundingRequest.findOneAndUpdate(
        { _id: requestId, status: 'approved' },
        { status: 'completed' },
        { session, new: true }
      );
      if (!request) throw new AppError('FUNDING_INVALID_STATE', 400, 'Funding request not approved');

      const account = await Account.findOneAndUpdate(
        { _id: request.accountId },
        { $inc: { cashBalanceMinor: -request.amountMinor, reservedCashMinor: -request.amountMinor } },
        { session, new: true }
      );

      await Transaction.create([{
        transactionGroupId: requestId.toString(),
        accountId: account._id,
        userId: request.userId,
        kind: 'cash',
        amountMinor: -request.amountMinor,
        balanceAfterMinor: account.cashBalanceMinor,
        fundingRequestId: requestId,
        description: `Withdrawal completion: ${request.amountMinor}`,
      }], { session });

      return request;
    });
  },
};

export default fundingService;

