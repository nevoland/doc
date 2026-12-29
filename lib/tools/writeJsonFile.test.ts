import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test } from "vitest";

import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { writeJsonFile } from "./writeJsonFile.ts";

test("writes indented JSON with a final line break", async () => {
  const path = join(await createTemporaryDirectory(), "value.json");
  await writeJsonFile(path, { name: "next" });
  expect(await readFile(path, "utf8")).toBe('{\n  "name": "next"\n}\n');
});
