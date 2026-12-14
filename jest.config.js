/** Jest configuration for RetireVault */
import { MongoMemoryReplSet } from 'mongodb-memory-server';

const replSet = new MongoMemoryReplSet({ instanceCount: 1, mongOptions: { net: { port: 27017 } } });

export default {
  testEnvironment: 'node',
  globalSetup: '<rootDir>/tests/setup.js',
  globalTeardown: '<rootDir>/tests/teardown.js',
  testMatch: [
    '<rootDir>/tests/unit/**/*.test.js',
    '<rootDir>/tests/integration/**/*.test.js',
    '<rootDir>/tests/concurrency/**/*.test.js',
    '<rootDir>/tests/security/**/*.test.js',
  ],
  // isolateModules: true,
  // transform: {
  //   '^.\\\\.(js|mjs|cjs)$': ['jest-transform-with-esm', { ESM: true }],
  // },
  // preset: 'ts-jest',
  // testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/scripts/'],
};
