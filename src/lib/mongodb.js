// mongodb.js (part 1 of N) - MongoDB connection with transaction support for replica sets

import { MongoClient, MongoMemoryReplSet } from 'mongodb';
import { logger } from '../utils/logger.js';
import { AppError } from '../middleware/error.js';

let mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
let mongoClient = null;
let replSetInstance = null;
let transactionSupported = false;

/** Check if the MongoDB deployment supports transactions (replica set required). */
async function checkTransactionSupport() {
  try {
    const client = new MongoClient(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      heartbeatFrequencyMS: 1000,
    });
    await client.connect();
    const result = await client.db().command('hello');
    await client.close();

    if (result.ismaster && result.ismaster.ismaster) {
      // Standalone - no transactions
      transactionSupported = false;
      logger.warn('MongoDB is standalone (not a replica set). Financial transactions not supported.');
      return false;
    } else if (result.secondary !== undefined) {
      // Replica set - transactions supported
      transactionSupported = true;
      logger.info('MongoDB replica set detected - transactions supported.');
      return true;
    } else {
      transactionSupported = false;
      logger.warn('MongoDB status unclear - transactions may not be available.');
      return false;
    }
  } catch (err) {
    transactionSupported = false;
    logger.error(`Failed to check MongoDB transaction support: ${err.message}`);
    return false;
  }
}

/** Initialize MongoDB connection. */
export async function initMongo() {
  if (!mongoUri) {
    throw new AppError('MISSING_MONGODB_URI', 500, 'MONGODB_URI environment variable is not set');
  }

  // For testing with mongodb-memory-server
  if (process.env.NODE_ENV === 'test') {
    if (!process.env.MONGODB_URI) {
      // We'll skip the replSet creation here and rely on the test env providing MONGODB_URI
    }
  }

  try {
    const client = new MongoClient(mongoUri, {
      maxPoolSize: 50,
      minPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
      heartbeatFrequencyMS: 1000,
    });

    await client.connect();
    mongoClient = client;

    // Check transaction support on first connect
    await checkTransactionSupport();

    logger.info('MongoDB connected successfully');
    return client;
  }
}

/** Get the connected MongoDB client. */
export function getClient() {
  if (!mongoClient) {
    throw new AppError('DB_NOT_CONNECTED', 500, 'MongoDB client not initialized');
  }
  return mongoClient;
}

/** Check if transactions are supported. */
export function isTransactionSupported() {
  return transactionSupported;
}

/** Execute a function inside a MongoDB transaction with retry logic. */
export async function withTransaction(fn) {
  if (!transactionSupported) {
    throw new AppError('TRANSACTIONS_NOT_SUPPORTED', 500, 'MongoDB transactions not supported without a replica set');
  }

  const client = getClient();
  let session;

  try {
    session = client.startSession();
    session.startTransaction({
      readConcern: { level: 'local' },
      writeConcern: { w: 'majority' },
    });

    const result = await fn({ session });

    // Commit the transaction
    await session.commitTransaction();
    session.endSession();

    logger.info('Transaction committed successfully');
    return result;
  } catch (err) {
    // Abort transaction on error
    if (session) {
      try {
        await session.abortTransaction();
        session.endSession();
        logger.info('Transaction aborted due to error');
      } catch (abortErr) {
        logger.error(`Failed to abort transaction: ${abortErr.message}`);
      }
    }

    // Retry on transient errors
    if (isTransientTransactionError(err)) {
      logger.warn(`Transient transaction error, retrying: ${err.message}`);
      try {
        const newSession = client.startSession();
        newSession.startTransaction({
          readConcern: { level: 'local' },
          writeConcern: { w: 'majority' },
        });
        const result = await fn({ session: newSession });
        await newSession.commitTransaction();
        newSession.endSession();
        return result;
      } catch (retryErr) {
        logger.error(`Transaction retry failed: ${retryErr.message}`);
      }
    }

    // Map specific error codes
    const mappedCode = mapTransactionError(err);
    throw new AppError(mappedCode, 500, 'Transaction failed', { originalError: err.message });
  }
}

/** Check if error is a transient transaction error. */
function isTransientTransactionError(err) {
  const transientCodes = ['TransientTransactionError', 'UnknownTransactionCommitResult', 'NetworkError'];
  const code = err.code || err.name;
  return transientCodes.some((c) => code.includes(c));
}

/** Map MongoDB errors to AppError codes. */
function mapTransactionError(err) {
  const code = err.code;
  if (code === 'ERR_TRANSACTION_COMMITTED') return 'TRANSACTION_COMMITTED';
  if (code === 'UnknownTransactionCommitResult') return 'UNKNOWN_TRANSACTION_COMMIT_RESULT';
  if (code === 'ExceededTimeLimit') return 'TRANSACTION_TIMED_OUT';
  if (code === 'UnknownTransactionCommitResult') return 'UNKNOWN_TRANSACTION_COMMIT_RESULT';
  return 'TRANSACTION_FAILED';
}

/** Close MongoDB connection (for testing/sigterm). */
export async function closeMongo() {
  try {
    if (mongoClient && (mongoClient.isConnected ? mongoClient.isConnected() : mongoClient.isConnected)) {
      await mongoClient.close();
      mongoClient = null;
      logger.info('MongoDB connection closed');
    }
    if (replSetInstance) {
      await replSetInstance.stop();
      replSetInstance = null;
      logger.info('MongoDB memory replica set stopped');
    }
  } catch (err) {
    logger.error(`Error closing MongoDB: ${err.message}`);
  }
}
