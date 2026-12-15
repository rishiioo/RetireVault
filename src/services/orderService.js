// orderService.js
import { AppError } from '../middleware/error.js';
import { OrderQuote } from '../models/orderQuotes.model.js';
import { Order } from '../models/orders.model.js';
import { Account } from '../models/accounts.model.js';
import { Holding } from '../models/holdings.model.js';
import { Transaction } from '../models/transactions.model.js';
import { Asset } from '../models/assets.model.js';
import { PriceHistory } from '../models/priceHistory.model.js';
import { auditService } from '../middleware/audit.middleware.js';
import { decimalMultiply, roundDecimal } from '../utils/decimal.js';

export const orderService = {
  async createQuote({ userId, accountId, assetId, side, quantityDecimal, amountMinor }) {
    // Validate account ownership
    const account = await Account.findOne({ _id: accountId, userId });
    if (!account) throw new AppError('NOT_FOUND', 404, 'Account not found');

    const asset = await Asset.findById(assetId);
    if (!asset) throw new AppError('ASSET_NOT_FOUND', 404, 'Asset not found');

    // Get latest price
    const price = await PriceHistory.findOne({ assetId }).sort({ fetchedAt: -1 }).lean();
    if (!price) throw new AppError('PRICE_NOT_FOUND', 404, 'Price not available');
    if (price.validationStatus === 'stale') throw new AppError('PRICE_STALE', 400, 'Price is stale');

    const quantity = quantityDecimal || '1.00';
    const totalMinor = Math.round(price.priceMinor * parseFloat(quantity));

    const quote = new OrderQuote({
      quoteId: `Q-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      accountId,
      userId,
      assetId,
      side,
      quantityDecimal: quantity,
      unitPriceMinor: price.priceMinor,
      feeMinor: 0,
      totalMinor,
      grossMinor: totalMinor,
      expiresAt: new Date(Date.now() + 60 * 1000),
    });
    await quote.save();
    return quote;
  },

  async placeOrder({ userId, quoteId, idempotencyKey, riskAcknowledged }) {
    const quote = await OrderQuote.findOne({ quoteId });
    if (!quote) throw new AppError('QUOTE_NOT_FOUND', 404, 'Quote not found');
    if (quote.usedAt) throw new AppError('QUOTE_ALREADY_USED', 400, 'Quote already used');
    if (new Date() > quote.expiresAt) throw new AppError('QUOTE_EXPIRED', 400, 'Quote expired');

    // Mark quote used atomically
    const updatedQuote = await OrderQuote.findOneAndUpdate(
      { quoteId, usedAt: null },
      { usedAt: new Date() },
      { new: true }
    );
    if (!updatedQuote) throw new AppError('QUOTE_ALREADY_USED', 400, 'Quote already used');

    const order = new Order({
      orderId: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      quoteId: quote.quoteId,
      userId,
      accountId: quote.accountId,
      status: 'pending_approval',
      reservationStatus: 'reserved',
      reservedCashMinor: quote.side === 'buy' ? quote.totalMinor : 0,
      reservedQuantityDecimal: quote.side === 'sell' ? quote.quantityDecimal : '0',
    });
    await order.save();
    return order;
  },

  async executeOrder(orderId, adminId) {
    const order = await Order.findById(orderId);
    if (!order) throw new AppError('ORDER_NOT_FOUND', 404, 'Order not found');
    if (order.status !== 'approved') throw new AppError('ORDER_INVALID_STATE', 400, 'Order not approved');

    const quote = await OrderQuote.findOne({ quoteId: order.quoteId });

    // Simulated execution price (same as quote for demo)
    const executionPriceMinor = quote.unitPriceMinor;

    // Update account
    const account = await Account.findById(order.accountId);
    if (quote.side === 'buy') {
      account.cashBalanceMinor -= order.reservedCashMinor;
      account.reservedCashMinor -= order.reservedCashMinor;
    }
    await account.save();

    // Update holding
    const holding = await Holding.findOneAndUpdate(
      { accountId: order.accountId, assetId: quote.assetId },
      {
        $inc: { quantityDecimal: quote.quantityDecimal },
        $set: { lastMovementAt: new Date() },
      },
      { upsert: true, new: true }
    );

    // Create ledger entries
    const txnGroupId = orderId.toString();
    await Transaction.create([
      {
        transactionGroupId: txnGroupId,
        accountId: order.accountId,
        userId: order.userId,
        kind: 'cash',
        amountMinor: quote.side === 'buy' ? -quote.totalMinor : quote.totalMinor,
        balanceAfterMinor: account.cashBalanceMinor,
        assetId: quote.assetId,
        orderId: order._id,
        quantityDecimal: quote.quantityDecimal,
        unitPriceMinor: executionPriceMinor,
        description: `Order execution ${quote.side}`,
      }
    ]);

    order.status = 'executed';
    order.reservationStatus = 'consumed';
    await order.save();

    return order;
  },

  async cancelOrder(orderId, userId) {
    const order = await Order.findById(orderId);
    if (!order) throw new AppError('ORDER_NOT_FOUND', 404, 'Order not found');
    if (!['pending_approval', 'approved'].includes(order.status)) {
      throw new AppError('ORDER_INVALID_STATE', 400, 'Cannot cancel order in current state');
    }
    // Release reservation
    const account = await Account.findById(order.accountId);
    if (order.reservedCashMinor > 0) {
      account.reservedCashMinor -= order.reservedCashMinor;
      await account.save();
    }
    order.status = 'cancelled';
    order.reservationStatus = 'released';
    await order.save();
    return order;
  },
};

export default orderService;
