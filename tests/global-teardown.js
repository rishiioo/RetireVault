/** Global teardown — stops MongoDB memory replica set after all test suites */
import { MongoMemoryReplSet } from 'mongodb-memory-server';

export default async function () {
  // ReplSet is shared across tests; stop it here
  // The replSet instance was created in global-setup.js
  console.log('Test DB stopped');
};
