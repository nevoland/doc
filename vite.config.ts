/// <reference types="vitest/config" />
import { resolve } from "node:path";

import { defineConfig } from "vite";
import moduleList from "vite-plugin-module-list";

export default defineConfig({
  plugins: [
    moduleList({
      mode: { extension: true, language: "ts", type: true },
      outputPath: resolve("lib/types.ts"),
      rootPath: resolve("lib/types"),
    }),
    moduleList({
      mode: { extension: true, language: "ts" },
      outputPath: resolve("lib/tools.ts"),
      rootPath: resolve("lib/tools"),
    }),
  ],
  test: {
    coverage: {
      exclude: [
        "lib/cli.ts",
        "lib/main.ts",
        "lib/tools.ts",
        "lib/types.ts",
        "lib/types/**",
      ],
      include: ["lib/**/*.ts"],
      reporter: ["text"],
      thresholds: {
        // Raised by `npm test` whenever coverage improves, toward a goal of 80%
        autoUpdate: true,
        branches: 83.43,
        functions: 90.29,
        lines: 88.25,
        statements: 88.38,
      },
    },
    // Git commands of the tests ignore the configuration of the machine, such as commit signing, and commit with this identity
    env: {
      GIT_AUTHOR_EMAIL: "test@example.com",
      GIT_AUTHOR_NAME: "Test",
      GIT_COMMITTER_EMAIL: "test@example.com",
      GIT_COMMITTER_NAME: "Test",
      GIT_CONFIG_GLOBAL: "/dev/null",
      GIT_CONFIG_NOSYSTEM: "1",
    },
    // The Playwright specs of `tests/` run with `npm run test:browser`
    include: ["lib/**/*.test.ts"],
    // Tests that run TypeDoc, Git or npm take a few seconds
    testTimeout: 60_000,
  },
});
