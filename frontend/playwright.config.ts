import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  retries: process.env.CI ? 2 : 0,
  reporter: [['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: 'coordinator',
      use: {
        storageState: 'tests/.auth/coordinator.json',
        ...devices['Desktop Chrome'],
      },
      dependencies: ['setup'],
      testIgnore: /auth\.setup\.ts/,
      testMatch: /coordinator\/.+\.spec\.ts/,
    },
    {
      name: 'professor',
      use: {
        storageState: 'tests/.auth/professor.json',
        ...devices['Desktop Chrome'],
      },
      dependencies: ['setup'],
      testMatch: /professor\/.+\.spec\.ts/,
    },
    {
      name: 'student',
      use: {
        storageState: 'tests/.auth/student.json',
        ...devices['Desktop Chrome'],
      },
      dependencies: ['setup'],
      testMatch: /student\/.+\.spec\.ts/,
    },
    {
      name: 'unauthenticated',
      use: { ...devices['Desktop Chrome'] },
      testMatch: /auth\/auth\.spec\.ts/,
    },
  ],
  webServer: [
    {
      command: 'node src/index.js',
      cwd: '../backend',
      port: 3000,
      reuseExistingServer: !process.env.CI,
      timeout: 15000,
    },
    {
      command: 'npm run dev',
      port: 5173,
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
  ],
});
