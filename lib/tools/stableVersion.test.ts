import { expect, test } from "vitest";

import { stableVersion } from "./stableVersion.ts";

test("returns the version of a stable release tag", () => {
  expect(stableVersion("v2.3.0")).toBe("2.3.0");
  expect(stableVersion("v0.10.12")).toBe("0.10.12");
});

test("leaves out prereleases, other names and leading zeros", () => {
  expect(stableVersion("v2.0.0-beta.1")).toBeUndefined();
  expect(stableVersion("2.3.0")).toBeUndefined();
  expect(stableVersion("v2.3")).toBeUndefined();
  expect(stableVersion("v02.3.0")).toBeUndefined();
  expect(stableVersion("latest")).toBeUndefined();
});
