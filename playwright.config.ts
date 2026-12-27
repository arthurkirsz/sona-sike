import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:3417', locale: 'fr-FR', channel: process.env.CI ? undefined : 'chrome', trace: 'off' },
  projects: [
    { name: 'ordinateur', use: { ...devices['Desktop Chrome'], channel: process.env.CI ? undefined : 'chrome' } },
    { name: 'telephone', use: { ...devices['Pixel 7'], channel: process.env.CI ? undefined : 'chrome' } },
  ],
  webServer: { command: 'pnpm start -p 3417', url: 'http://localhost:3417/fr', reuseExistingServer: !process.env.CI },
})
