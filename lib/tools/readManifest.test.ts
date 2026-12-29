import { join } from "node:path";

import { expect, test } from "vitest";

import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { readManifest } from "./readManifest.ts";
import { writeJsonFile } from "./writeJsonFile.ts";

test("reads the manifest of a rendered version, if any", async () => {
  const folder = await createTemporaryDirectory();
  expect(await readManifest(folder)).toBeUndefined();
  const manifest = {
    commit: "abc",
    generator: "1.0.0",
    lifespan: "123",
    tag: "v1.0.0",
  };
  await writeJsonFile(join(folder, ".manifest.json"), manifest);
  expect(await readManifest(folder)).toEqual(manifest);
});
