/** Global setup — starts MongoDB memory replica set before all test suites */
import { MongoMemoryReplSet } from 'mongodb-memory-server';

let replSet = null;

export default async function () {
  replSet = new MongoMemoryReplSet({ instanceCount: 1, mongOptions: { net: { port: 27017 } } });
  const uri = await replSet.getUri();
  process.env.MONGODB_URI = uri;
  console.log(`Test DB started at ${uri}`);
};

/** Access the replSet instance for teardown */
export function getReplSet() {
  return replSet;
};
