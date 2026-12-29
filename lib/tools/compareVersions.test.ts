import { expect, test } from "vitest";

import { compareVersions } from "./compareVersions.ts";

test("compares versions by semantic version precedence, not as text", () => {
  expect(compareVersions("1.10.0", "1.9.2")).toBeGreaterThan(0);
  expect(compareVersions("1.9.2", "1.10.0")).toBeLessThan(0);
  expect(compareVersions("2.0.0", "1.99.99")).toBeGreaterThan(0);
  expect(compareVersions("1.2.10", "1.2.9")).toBeGreaterThan(0);
});

test("returns zero for equal versions", () => {
  expect(compareVersions("1.2.3", "1.2.3")).toBe(0);
});
