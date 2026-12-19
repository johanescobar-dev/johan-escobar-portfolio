import { defineConfig } from "@playwright/test";
const worker = process.env.WORKER_TEST === "1";
const baseURL =
  process.env.TEST_URL ||
  (worker ? "http://127.0.0.1:8977" : "http://localhost:4173");
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  use: { baseURL },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: worker
          ? "node node_modules/wrangler/bin/wrangler.js dev --local --port 8977 --ip 127.0.0.1"
          : "npm run preview",
        url: baseURL + "/es/",
        timeout: 60000,
      },
});
