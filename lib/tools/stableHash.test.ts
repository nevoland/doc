import { expect, test } from "vitest";

import { stableHash } from "./stableHash.ts";

test("gives the same hash whatever the order of the keys", () => {
  expect(stableHash({ a: { since: "1.0.0" }, b: { removed: "2.0.0" } })).toBe(
    stableHash(
      Object.fromEntries([
        ["b", { removed: "2.0.0" }],
        ["a", { since: "1.0.0" }],
      ]),
    ),
  );
});

test("gives another hash for another value", () => {
  expect(stableHash({ a: { since: "1.0.0" } })).not.toBe(
    stableHash({ a: { since: "1.1.0" } }),
  );
  expect(stableHash({ a: { since: "1.0.0" } })).toHaveLength(16);
});
