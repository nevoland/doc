import { defineConfig, devices } from "@playwright/test";

/**
 * Port of the server of the fixture's documentation site.
 */
const PORT = 5193;

export default defineConfig({
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  testDir: "tests",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${PORT}`,
  },
  webServer: {
    command: `node tests/serveFixture.ts ${PORT}`,
    // Creating the fixture repository and rendering its site comes first
    timeout: 300_000,
    url: `http://localhost:${PORT}/doc/`,
  },
});
