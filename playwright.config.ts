import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  timeout: 60000,
  workers: 2,
  use: {
    baseURL: "http://127.0.0.1:5182",
    channel: process.env.CV_BROWSER || undefined,
  },
  webServer: {
    command:
      "pnpm build && pnpm exec vite preview --host 127.0.0.1 --port 5182 --strictPort",
    url: "http://127.0.0.1:5182",
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    [1920, 1080],
    [1440, 900],
    [390, 844],
  ].map(([width, height]) => ({
    name: width + "x" + height,
    use: { viewport: { width, height } },
  })),
});
