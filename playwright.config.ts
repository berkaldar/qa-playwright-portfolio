import { defineConfig, devices } from '@playwright/test';
import { config } from './src/config';

const browsers = {
  chromium: 'Desktop Chrome',
  firefox: 'Desktop Firefox',
  webkit: 'Desktop Safari',
} as const;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // The targets are shared public demo servers: stay polite.
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }], ['list']]
    : [['html', { open: 'never' }], ['list']],
  use: {
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      // Restful Booker answers 418 to POST /booking without an Accept header.
      use: { baseURL: config.apiBaseUrl, extraHTTPHeaders: { Accept: 'application/json' } },
    },
    ...Object.entries(browsers).map(([name, device]) => ({
      name,
      testDir: './tests/ui',
      use: { ...devices[device], baseURL: config.uiBaseUrl },
    })),
    {
      name: 'a11y',
      testDir: './tests/a11y',
      use: { ...devices['Desktop Chrome'], baseURL: config.uiBaseUrl },
    },
  ],
});
