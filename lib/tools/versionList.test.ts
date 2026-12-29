import { expect, test } from "vitest";

import type { ReleaseTag } from "../types.ts";
import { versionList } from "./versionList.ts";

function tag(version: string, documented = true): ReleaseTag {
  return {
    commit: `commit-${version}`,
    documented,
    major: Number(version.split(".")[0]),
    name: `v${version}`,
    version,
  };
}

test("picks the highest tag of each major version, highest major version first", () => {
  expect(
    versionList([tag("0.1.0"), tag("1.0.0"), tag("1.2.0"), tag("2.0.0")]).map(
      ({ name }) => name,
    ),
  ).toEqual(["v2.0.0", "v1.2.0", "v0.1.0"]);
});

test("orders by semantic version, not as text", () => {
  expect(
    versionList([tag("1.9.2"), tag("1.10.0")]).map(({ name }) => name),
  ).toEqual(["v1.10.0"]);
});

test("keeps the highest tag when a maintenance release comes later", () => {
  expect(
    versionList([tag("2.3.0"), tag("3.0.0"), tag("2.1.4")]).map(
      ({ name }) => name,
    ),
  ).toEqual(["v3.0.0", "v2.3.0"]);
});

test("leaves out a major version whose highest tag has no TypeDoc configuration", () => {
  expect(
    versionList([tag("1.0.0"), tag("1.1.0", false), tag("2.0.0")]).map(
      ({ name }) => name,
    ),
  ).toEqual(["v2.0.0"]);
});

test("returns nothing without tags", () => {
  expect(versionList([])).toEqual([]);
});
