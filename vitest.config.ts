import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * Unit and integration tests (Vitest), run with `npm test`.
 *   tests/unit         pure logic: formatting, image sizes, email building, form validation
 *   tests/integration  the real CMS content and Keystatic reader (no browser)
 * Browser tests live in tests/e2e and run with Playwright (`npm run test:e2e`).
 */
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname) },
  },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts", "tests/integration/**/*.test.ts"],
    // The CMS content tests write and remove a temporary article; keep files serial.
    fileParallelism: false,
  },
});
