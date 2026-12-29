import { expect, test } from "vitest";

import type { Manifest } from "../types.ts";
import { sameManifest } from "./sameManifest.ts";

const MANIFEST: Manifest = {
  commit: "abc",
  generator: "1.0.0",
  lifespan: "123",
  tag: "v2.3.0",
};

test("reuses a render made from the same tag, commit, versions and generator", () => {
  expect(sameManifest({ ...MANIFEST }, MANIFEST)).toBe(true);
});

test("renders again when anything differs, or without a previous render", () => {
  expect(sameManifest(undefined, MANIFEST)).toBe(false);
  expect(sameManifest({ ...MANIFEST, tag: "v2.4.0" }, MANIFEST)).toBe(false);
  expect(sameManifest({ ...MANIFEST, commit: "def" }, MANIFEST)).toBe(false);
  expect(sameManifest({ ...MANIFEST, lifespan: "456" }, MANIFEST)).toBe(false);
  expect(sameManifest({ ...MANIFEST, generator: "1.1.0" }, MANIFEST)).toBe(
    false,
  );
});
