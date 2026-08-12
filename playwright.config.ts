import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [
    process.env.CI ? ['github'] : ['list'],
    ['json', { outputFile: 'test-results/results.json' }],
    ['html', { open: 'never' }]
  ],
  use: {
    baseURL: 'http://127.0.0.1:4180',
    extraHTTPHeaders: {
      Accept: 'application/json'
    }
  },
  webServer: {
    command: 'npm start',
    url: 'http://127.0.0.1:4180/health',
    reuseExistingServer: !process.env.CI
  }
});

