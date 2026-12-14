/** Test setup — starts MongoDB memory replica set before all test suites */
import { MongoMemoryReplSet } from 'mongodb-memory-server';

let replSet = null;

/** Start MongoDB memory replica set and set MONGODB_URI for tests. */
export default async function () {
  replSet = new MongoMemoryReplSet({ instanceCount: 1, mongOptions: { net: { port: 27017 } } });
  await replSet.start();

  const uri = await replSet.getUri();
  process.env.MONGODB_URI = uri;
  console.log(`Test DB started at ${uri}`);
};
/** Stop MongoDB replica set after all tests. */
export async function stop() {
  if (replSet) {
    await replSet.stop();
    replSet = null;
  }
}

