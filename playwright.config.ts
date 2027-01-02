import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // capped: the default (half the cores, 8 here) runs software-GL pages side by side until timing checks starve on this laptop
  workers: 4,
  // CI (.github/workflows/test.yml): traces kept for failed tests, uploaded with the report
  // (a room's own event does not play by itself in the tests: each presses what it wants to see; tests/visit.spec.ts turns it on)
  use: { baseURL: 'http://localhost:3100', storageState: { cookies: [], origins: [{ origin: 'http://localhost:3100', localStorage: [{ name: 'dsf-auto', value: 'off' }] }] }, trace: process.env.CI ? 'retain-on-failure' : 'off' },
  projects: [
    { name: 'desktop-1440', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile-390', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
  // UNIT=1 runs the pure-logic specs without building the site
  webServer: process.env.UNIT ? undefined : { command: 'npm run build && npx next start -p 3100', url: 'http://localhost:3100', reuseExistingServer: true, timeout: 180_000 },
});
