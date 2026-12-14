/** Test setup — MongoDB memory replica set management */
import { MongoMemoryReplSet } from 'mongodb-memory-server';

let replSet = null;
let originalUri = process.env.MONGODB_URI;

/** Start MongoDB memory replica set and set MONGODB_URI for tests. */
export async function start() {
  replSet = new MongoMemoryReplSet({ instanceCount: 1, mongOptions: { net: { port: 27017 } } });
  const uri = await replSet.getUri();
  process.env.MONGODB_URI = uri;
  logger.info(`Test DB started at ${uri}`);
}

/** Stop MongoDB replica set after all tests. */
export async function stop() {
  if (replSet) {
    await replSet.stop();
    replSet = null;
    logger.info('Test DB stopped');
  }
}

// Restore original MONGODB_URI on teardown
process.env.MONGODB_URI = originalUri;

