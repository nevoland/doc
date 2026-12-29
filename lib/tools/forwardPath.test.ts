import { expect, test } from "vitest";

import { forwardPath } from "./forwardPath.ts";

test("forwards to the highest major version", () => {
  expect(
    forwardPath([
      { name: "next", path: "next/" },
      { name: "v2", path: "v2/", version: "2.3.0" },
      { name: "v1", path: "v1/", version: "1.10.4" },
    ]),
  ).toBe("v2/");
});

test("forwards to next when no release has documentation", () => {
  expect(forwardPath([{ name: "next", path: "next/" }])).toBe("next/");
});
