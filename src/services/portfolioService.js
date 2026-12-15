// portfolioService.js
import { AppError } from '../middleware/error.js';
import { Account } from '../models/accounts.model.js';
import { Holding } from '../models/holdings.model.js';
import { Asset } from '../models/assets.model.js';
import { PriceHistory } from '../models/priceHistory.model.js';

export const portfolioService = {
  async getPortfolio(accountId) {
    const account = await Account.findById(accountId);
    if (!account) throw new AppError('ACCOUNT_NOT_FOUND', 404, 'Account not found');

    const holdings = await Holding.find({ accountId }).populate('assetId');
    let holdingsValue = 0;
    let totalValue = account.cashBalanceMinor;

    for (const holding of holdings) {
      const price = await PriceHistory.findOne({ assetId: holding.assetId }).sort({ fetchedAt: -1 }).lean();
      if (price) {
        holdingsValue += price.priceMinor * parseFloat(holding.quantityDecimal);
        totalValue += price.priceMinor * parseFloat(holding.quantityDecimal);
      }
    }

    return {
      accountId,
      cashBalanceMinor: account.cashBalanceMinor,
      reservedCashMinor: account.reservedCashMinor,
      availableCashMinor: account.cashBalanceMinor - account.reservedCashMinor,
      holdingsValueMinor: holdingsValue,
      totalValueMinor: totalValue,
      holdings,
    };
  },

  async getPerformance(accountId, range) {
    // Return snapshot data
    return { range, data: [] };
  },
};

export default portfolioService;
