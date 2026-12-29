import { readdir, realpath } from "node:fs/promises";

import { expect, test } from "vitest";

import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";

test("creates an empty folder and returns its real path", async () => {
  const directory = await createTemporaryDirectory();
  expect(await readdir(directory)).toEqual([]);
  expect(await realpath(directory)).toBe(directory);
});
