import { defineConfig, devices } from "@playwright/test";

const deploymentUrl = process.env.STOREFRONT_BASE_URL;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  use: { baseURL: deploymentUrl ?? "http://127.0.0.1:3100", trace: "retain-on-failure" },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
  ],
  webServer: deploymentUrl ? undefined : {
    command: "pnpm start --port 3100",
    url: "http://127.0.0.1:3100/api/health",
    reuseExistingServer: !process.env.CI,
  },
});
