import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './test',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  
  use: {
    /* 1. Usamos una variable exclusiva para el Front o caemos en localhost:3000 */
    baseURL: process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],

  /* 2. El WebServer SIEMPRE debe levantar y escuchar el Frontend localmente */
  webServer: {
    // En CI es mil veces más rápido y estable usar build + start
    command: process.env.CI ? 'npm run build && npm run start' : 'npm run dev', 
    url: 'http://localhost:3000', 
    reuseExistingServer: !process.env.CI,
    stdout: 'ignore',
    stderr: 'pipe',
    timeout: 180 * 1000, // 3 minutos por si el build de Next tarda en GitHub
  },
});