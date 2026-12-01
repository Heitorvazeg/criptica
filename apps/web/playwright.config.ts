import { defineConfig, devices } from '@playwright/test';

// Fluxo principal de ponta a ponta. Precisa da API e do banco com seed rodando.
export default defineConfig({
  testDir: './e2e',
  use: { baseURL: process.env.WEB_URL ?? 'http://localhost:3000' },
  projects: [{ name: 'celular', use: { ...devices['Pixel 7'] } }],
  webServer: { command: 'pnpm dev', url: 'http://localhost:3000', reuseExistingServer: true },
});
