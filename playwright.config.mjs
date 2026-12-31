import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  use: { baseURL: 'http://127.0.0.1:3197', trace: 'retain-on-failure' },
  webServer: {
    command: 'npm start',
    url: 'http://127.0.0.1:3197',
    env: { PORT: '3197' }
  },
  projects: [
    { name: 'desktop', use: { browserName:'chromium', viewport:{ width:1364, height:1024 } } },
    { name: 'mobile', use: { browserName:'chromium', viewport:{ width:390, height:844 } } }
  ]
});
