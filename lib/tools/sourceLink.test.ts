import { expect, test } from "vitest";

import { sourceLink } from "./sourceLink.ts";

const TEMPLATE =
  "https://github.com/owner/name/blob/{gitRevision}/{path}#L{line}";

test("links sources to the revision on GitHub, from any form of its address", () => {
  expect(sourceLink("https://github.com/owner/name.git", "v2.3.0")).toEqual({
    gitRevision: "v2.3.0",
    sourceLinkTemplate: TEMPLATE,
  });
  expect(sourceLink("https://github.com/owner/name", "v2.3.0")).toEqual({
    gitRevision: "v2.3.0",
    sourceLinkTemplate: TEMPLATE,
  });
  expect(sourceLink("git@github.com:owner/name.git", "v2.3.0")).toEqual({
    gitRevision: "v2.3.0",
    sourceLinkTemplate: TEMPLATE,
  });
});

test("links nothing without a GitHub remote", () => {
  expect(sourceLink(undefined, "v2.3.0")).toBeUndefined();
  expect(
    sourceLink("https://gitlab.com/owner/name.git", "v2.3.0"),
  ).toBeUndefined();
});
