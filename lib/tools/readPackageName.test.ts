import { basename } from "node:path";

import { expect, test } from "vitest";

import { writeFileMap } from "../../tests/writeFileMap.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { readPackageName } from "./readPackageName.ts";

test("reads the name of the package", async () => {
  const directory = await createTemporaryDirectory();
  await writeFileMap(directory, {
    "package.json": '{ "name": "@scope/name" }',
  });
  expect(await readPackageName(directory)).toBe("@scope/name");
});

test("falls back to the name of the folder", async () => {
  const directory = await createTemporaryDirectory();
  expect(await readPackageName(directory)).toBe(basename(directory));
});
