const { defineConfig, devices } = require('@playwright/test');

const port = Number(process.env.TEST_PORT) || 4173;
const baseURL = process.env.BASE_URL || `http://127.0.0.1:${port}`;
const channel = process.env.PLAYWRIGHT_CHANNEL;

module.exports = defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.js/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]]
    : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(channel ? { channel } : {}),
      },
    },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'node tests/static-server.js',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 15000,
        env: { PORT: String(port) },
      },
});
