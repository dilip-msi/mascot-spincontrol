import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests against the production build running on Cloudflare's local
 * runtime (`npm run preview`). Run with `npm run test:e2e`.
 *
 * If a preview is already running on the port it is reused; otherwise it is
 * built and started (takes a few minutes). Uses the installed Google Chrome.
 */
const PORT = 8790;
const baseURL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL,
    channel: "chrome",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `npm run preview -- --port ${PORT}`,
        url: `${baseURL}/blogs/latest-posts`,
        reuseExistingServer: true,
        timeout: 15 * 60 * 1000,
      },
});
