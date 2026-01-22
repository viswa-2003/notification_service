require('dotenv').config({ path: '.env.test' });

module.exports = {
  testEnvironment: 'node',
  testTimeout: 30000,
  verbose: true,
  roots: ['<rootDir>/tests'],
  globalSetup: '<rootDir>/tests/setup.js',
  globalTeardown: '<rootDir>/tests/teardown.js'
};
