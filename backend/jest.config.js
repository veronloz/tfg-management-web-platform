module.exports = {
  testEnvironment: 'node',
  globalSetup: './tests/globalSetup.js',
  globalTeardown: './tests/globalTeardown.js',
  setupFiles: ['./tests/env.js'],
  testMatch: ['**/tests/**/*.test.js'],
  forceExit: true,
};
