import 'dotenv/config';
import { defineConfig } from '@playwright/test';

// Tests de sécurité de bout en bout. À lancer sur une base de TEST, jamais sur la base de production :
// ils créent des comptes, des idées et des inscriptions.
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: process.env.TEST_URL ?? 'http://localhost:3000',
    trace: 'off',
  },
  webServer: process.env.TEST_URL
    ? undefined
    : { command: 'npm run start', url: 'http://localhost:3000', reuseExistingServer: true, timeout: 120_000 },
});
