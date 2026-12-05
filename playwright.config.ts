import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://localhost:3100' },
  projects: [
    { name: 'desktop-1440', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile-390', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
  // UNIT=1 runs the pure-logic specs without building the site
  webServer: process.env.UNIT ? undefined : { command: 'npm run build && npx next start -p 3100', url: 'http://localhost:3100', reuseExistingServer: true, timeout: 180_000 },
});
