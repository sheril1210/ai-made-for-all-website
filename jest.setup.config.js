/**
 * Jest Configuration for Setup Tests
 * Used to validate Story 1.1 - Next.js Project Initialization
 */

module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/setup/**/*.test.js'],
  collectCoverage: false,
  verbose: true,
  testTimeout: 70000, // 70 seconds to account for dev server tests
  maxWorkers: 1, // Run tests serially to avoid port conflicts
};
