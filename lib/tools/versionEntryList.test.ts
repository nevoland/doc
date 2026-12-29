import { expect, test } from "vitest";

import type { Manifest } from "../types.ts";
import { versionEntryList } from "./versionEntryList.ts";

function manifest(tag: string): Manifest {
  return { commit: "abc", generator: "1.0.0", lifespan: "123", tag };
}

test("lists next, then each major version, highest first", () => {
  expect(
    versionEntryList([
      manifest("v1.10.4"),
      manifest("v10.0.0"),
      manifest("v2.3.0"),
    ]),
  ).toEqual([
    { name: "next", path: "next/" },
    { name: "v10", path: "v10/", version: "10.0.0" },
    { name: "v2", path: "v2/", version: "2.3.0" },
    { name: "v1", path: "v1/", version: "1.10.4" },
  ]);
});

test("lists next alone without rendered major versions", () => {
  expect(versionEntryList([])).toEqual([{ name: "next", path: "next/" }]);
});
