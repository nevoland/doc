import { expect, test } from "vitest";

import { menuTarget } from "./menuTarget.ts";

test("opens the same page in the other version", () => {
  expect(
    menuTarget({
      pageUrl: "https://example.github.io/name/doc/v2/functions/bar.html#bar",
      targetRootUrl: "https://example.github.io/name/doc/v1/",
      versionRootUrl: "https://example.github.io/name/doc/v2/",
    }),
  ).toBe("https://example.github.io/name/doc/v1/functions/bar.html#bar");
});

test("opens the start page of the other version for a page outside the version", () => {
  expect(
    menuTarget({
      pageUrl: "https://example.github.io/name/",
      targetRootUrl: "https://example.github.io/name/doc/v1/",
      versionRootUrl: "https://example.github.io/name/doc/v2/",
    }),
  ).toBe("https://example.github.io/name/doc/v1/");
});
