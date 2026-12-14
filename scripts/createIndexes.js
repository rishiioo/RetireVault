// createIndexes.js
// Controlled, repeatable index creation for all MongoDB collections.
// Unique indexes must NOT depend on app-startup races.
// Run: node scripts/createIndexes.js

import { initMongo, getClient } from '../lib/mongodb.js';
import { AppError } from '../middleware/error.js';

(async () => {
  try {
    const client = await initMongo();
    const db = client.db();

    console.log('Creating indexes...\n');

    // Users
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('users').createIndex({ mfaSecret: 1 }, { sparse: true });
    await db.collection('users').createIndex({ role: 1, status: 1 });

    // Refresh Tokens
    await db.collection('refreshTokens').createIndex({ tokenId: 1, userId: 1 }, { unique: true });
    await db.collection('refreshTokens').createIndex({ expiresAt: 1 }); // TTL

    // Verification Tokens
    await db.collection('verificationTokens').createIndex({ token: 1 }, { unique: true, sparse: true });
    await db.collection('verificationTokens').createIndex({ purpose: 1, createdAt: 1 });
    await db.collection('verificationTokens').createIndex({ expiresAt: 1 }); // TTL

    // Audit Logs
    await db.collection('auditLogs').createIndex({ entityType: 1, entityId: 1, createdAt: -1 });
    await db.collection('auditLogs').createIndex({ prevHash: 1 }, { sparse: true, unique: true });

    // KYC Records
    await db.collection('kycRecords').createIndex({ userId: 1 }, { unique: true, sparse: true });
    await db.collection('kycRecords').createIndex({ status: 1, submittedAt: -1 });

    // Documents
    await db.collection('documents').createIndex({ userId: 1, type: 1 });
    await db.collection('documents').createIndex({ uploadedAt: -1 });

    // Beneficiaries
    await db.collection('beneficiaries').createIndex({ userId: 1, status: 1 });

    // Accounts
    await db.collection('accounts').createIndex({ userId: 1, status: 1 });
    await db.collection('accounts').createIndex({ currency: 1, status: 1 });
    await db.collection('accounts').createIndex({ version: 1 });
    await db.collection('accounts').createIndex(
      { userId: 1, status: 1 },
      { partialFilterExpression: { status: 'active' } }
    );

    // Transactions
    await db.collection('transactions').createIndex({ transactionGroupId: 1, createdAt: 1 });
    await db.collection('transactions').createIndex({ createdAt: -1 });

    // Funding Requests
    await db.collection('fundingRequests').createIndex({ userId: 1, status: 1 });
    await db.collection('fundingRequests').createIndex({ type: 1, status: 1 });
    await db.collection('fundingRequests').createIndex({ createdAt: -1 });

    // Order Quotes
    await db.collection('orderQuotes').createIndex({ quoteId: 1 }, { unique: true });
    await db.collection('orderQuotes').createIndex({ userId: 1, expiresAt: 1 });
    await db.collection('orderQuotes').createIndex({ usedAt: 1 });
    await db.collection('orderQuotes').createIndex(
      { userId: 1, idempotencyKey: 1 },
      { unique: true, partialFilterExpression: { idempotencyKey: { $exists: true } } }
    );

    // Orders
    await db.collection('orders').createIndex({ orderId: 1 }, { unique: true });
    await db.collection('orders').createIndex({ userId: 1, status: 1, createdAt: -1 });
    await db.collection('orders').createIndex({ quoteId: 1 });
    await db.collection('orders').createIndex({ reservationStatus: 1 });
    await db.collection('orders').createIndex({ version: 1 });

    // Holdings
    await db.collection('holdings').createIndex({ accountId: 1, assetId: 1 }, { unique: true });
    await db.collection('holdings').createIndex({ accountId: 1, status: 1 });
    await db.collection('holdings').createIndex({ version: 1 });

    // Exchange Rates
    await db.collection('exchangeRates').createIndex({ rateId: 1 }, { unique: true });
    await db.collection('exchangeRates').createIndex({ baseCurrency: 1, counterCurrency: 1, fetchedAt: -1 });
    await db.collection('exchangeRates').createIndex({ validUntil: 1 }); // TTL

    // Portfolio Snapshots
    await db.collection('portfolioSnapshots').createIndex(
      { accountId: 1, snapshotAt: 1 },
      { unique: true }
    );
    await db.collection('portfolioSnapshots').createIndex({ createdAt: -1 });

    // Notifications
    await db.collection('notifications').createIndex({ userId: 1, status: 1, createdAt: -1 });
    await db.collection('notifications').createIndex({ type: 1, read: 1, createdAt: -1 });

    // Support Tickets
    await db.collection('supportTickets').createIndex({ ticketId: 1 }, { unique: true });
    await db.collection('supportTickets').createIndex({ userId: 1, status: 1, createdAt: -1 });
    await db.collection('supportTickets').createIndex({ assignedTo: 1 });

    // Fee Schedules
    await db.collection('feeSchedules').createIndex({ effectiveAt: 1, version: 1 });
    await db.collection('feeSchedules').createIndex({ _id: 1 }, { unique: true });

    // Jurisdiction Configs
    await db.collection('jurisdictionConfigs').createIndex({ countryCode: 1 }, { unique: true });
    await db.collection('jurisdictionConfigs').createIndex({ version: -1 });

    // System Settings
    await db.collection('systemSettings').createIndex({ _id: 1 }, { unique: true });

    console.log('All indexes created successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error creating indexes:', err.message);
    process.exit(1);
  }
})();
