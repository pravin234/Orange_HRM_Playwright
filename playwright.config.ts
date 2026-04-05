import type { PlaywrightTestConfig } from "@playwright/test";
import { defineConfig, devices } from "@playwright/test";
import { Config } from "./src/utils/config.js";

/**
 * Playwright Configuration for OrangeHRM Demo
 * Optimized for parallel browser testing across Chromium and Firefox
 *
 * Environment Variables:
 * - BASE_URL: Application URL to run against
 * - HEADED: Run tests in headed mode (default: false)
 * - SLOW_MO: Slow down actions (ms)
 * - WORKERS: Number of parallel workers (default: auto)
 * - RETRIES: Number of retries on failure (default: 1)
 * - TIMEOUT: Test timeout in ms (default: 30000)
 */

const isHeaded = process.env.HEADED === "true";
const slowMo = process.env.SLOW_MO ? parseInt(process.env.SLOW_MO) : undefined;
const workers = process.env.WORKERS ? parseInt(process.env.WORKERS) : undefined;
const environmentConfig = Config.getInstance().get();

const config: PlaywrightTestConfig = defineConfig({
  testDir: "./tests",

  // Timeouts
  timeout: 30 * 1000,
  expect: {
    timeout: 5000,
  },
  globalTimeout: 2 * 60 * 1000, // 2 minutes total

  // Parallel Execution Settings
  fullyParallel: true,
  workers: workers || "50%", // Use 50% of available CPU cores
  maxFailures: undefined, // Run all tests even if some fail
  retries: process.env.RETRIES ? parseInt(process.env.RETRIES) : 1,

  // Reporters - HTML + List + Allure
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["junit", { outputFile: "test-results/junit.xml" }],
    ["json", { outputFile: "test-results/results.json" }],
  ],

  // Global Browser Settings
  use: {
    actionTimeout: 10000,
    baseURL: environmentConfig.baseURL,
    headless: !isHeaded,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "retain-on-failure",
  },

  // Browser Projects with Parallel Execution
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: {
          args: [
            "--disable-blink-features=AutomationControlled",
            "--disable-dev-shm-usage", // Disable shared memory for stability
          ],
        },
      },
    },
    {
      name: "firefox",
      use: {
        ...devices["Desktop Firefox"],
      },
    },
  ],

  // Output Directory for Test Artifacts
  outputDir: "test-results",

  // Web Server (if needed for local testing)
  // webServer: {
  //   command: 'npm run dev',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});

export default config;
