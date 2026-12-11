import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: 'http://localhost:4273',
    // usa o Google Chrome já instalado; o tamanho é o do tablet de referência
    channel: 'chrome',
    viewport: { width: 1280, height: 800 },
  },
  webServer: {
    command: 'npm run preview -- --port 4273 --strictPort --bypass-lock',
    url: 'http://localhost:4273',
    reuseExistingServer: false,
  },
});
