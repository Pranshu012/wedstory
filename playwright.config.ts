import { defineConfig } from "@playwright/test";
const origin = "http://127.0.0.1:3220";
export default defineConfig({
  testDir: "./tests/browser",
  timeout: 60000,
  expect: { timeout: 8000 },
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  use: {
    baseURL: origin,
    viewport: { width: 1440, height: 960 },
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm start -- --hostname 127.0.0.1 --port 3220",
    url: origin,
    reuseExistingServer: false,
    timeout: 60000,
  },
});
