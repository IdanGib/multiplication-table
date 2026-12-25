import { defineConfig } from "@playwright/test";

// The tests open the built website and the built extension, as people get them. `npm test` builds both first.
export default defineConfig({
  testDir: "tests",
  forbidOnly: Boolean(process.env.CI),
  // A phone held upright, where the table is used the most.
  use: { baseURL: "http://localhost:4173/", viewport: { width: 390, height: 844 } },
  webServer: { command: "npm run preview -- --strictPort", url: "http://localhost:4173/" },
  // What a recording holds is the same on every computer, so it has one file.
  snapshotPathTemplate: "{testDir}/{arg}{ext}",
});
