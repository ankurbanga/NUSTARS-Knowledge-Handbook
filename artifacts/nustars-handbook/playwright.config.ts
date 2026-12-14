import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Use the managed handbook workflow through the shared proxy, not a second dev server.
// Outside Replit, point this at an already-running handbook server.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
  || (existsSync('/repl/tools/bin/chromium') ? '/repl/tools/bin/chromium' : undefined);

export default defineConfig({
  testDir: './e2e',
  outputDir: '../../generated-artifacts/handbook-e2e/results',
  reporter: [
    ['list'],
    ['html', { outputFolder: '../../generated-artifacts/handbook-e2e/report', open: 'never' }],
  ],
  fullyParallel: true,
  workers: 2,
  retries: 0,
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: process.env.HANDBOOK_E2E_BASE_URL || 'http://localhost:80',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } },
      testIgnore: '**/mobile.spec.ts',
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' },
      testIgnore: '**/desktop.spec.ts',
    },
  ],
});
