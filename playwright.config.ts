import { defineConfig } from "@playwright/test";
const baseURL = process.env.TEST_URL || "http://localhost:4173";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  use: { baseURL },
  webServer: process.env.TEST_URL
    ? undefined
    : { command: "npm run preview", url: baseURL + "/es/", timeout: 60000 },
});
