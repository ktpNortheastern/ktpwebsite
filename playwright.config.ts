import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3173";
export default defineConfig({
  testDir: "./checks",
  workers: 2,
  fullyParallel: true,
  reporter: [["list"], ["./checks/issue-reporter.ts"]],
  use: { baseURL, screenshot: { mode: "only-on-failure", fullPage: true }, actionTimeout: 6000 },
  webServer: { command: "bun run start -H 127.0.0.1 -p 3173", url: baseURL },
});
