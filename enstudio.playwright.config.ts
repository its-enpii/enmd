import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  retries: 0,
  timeout: 90000,
  use: {
    baseURL: 'http://127.0.0.1:4317',
  },
  webServer: {
    command: 'node node_modules/nuxt/bin/nuxt.mjs build && node .output/server/index.mjs',
    url: 'http://127.0.0.1:4317/',
    reuseExistingServer: false,
    timeout: 240000,
    env: {
      NITRO_HOST: '127.0.0.1',
      NITRO_PORT: '4317',
      HOST: '127.0.0.1',
      PORT: '4317',
      NUXT_TELEMETRY_DISABLED: '1',
    },
  },
});
