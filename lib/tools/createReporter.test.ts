import process from "node:process";

import { afterEach, expect, test, vi } from "vitest";

import { createReporter } from "./createReporter.ts";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

test("prints steps on the standard output and problems on the standard error", () => {
  const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
  const warn = vi.spyOn(console, "warn").mockReturnValue();
  vi.stubEnv("GITHUB_ACTIONS", "");
  const reporter = createReporter();
  reporter.info("Rendering next");
  reporter.warn("Could not render v1");
  expect(write).toHaveBeenCalledWith("Rendering next\n");
  expect(warn).toHaveBeenCalledWith("Warning: Could not render v1");
});

test("prints problems as warning annotations in GitHub Actions", () => {
  const warn = vi.spyOn(console, "warn").mockReturnValue();
  vi.stubEnv("GITHUB_ACTIONS", "true");
  createReporter().warn("Could not render v1: 100%\nfailed");
  expect(warn).toHaveBeenCalledWith(
    "::warning::Could not render v1: 100%25%0Afailed",
  );
});
