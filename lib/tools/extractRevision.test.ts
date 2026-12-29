import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test } from "vitest";

import { createFixtureRepository } from "../../tests/createFixtureRepository.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { extractRevision } from "./extractRevision.ts";

test("writes the files of a revision into a folder", async () => {
  const directory = await createTemporaryDirectory();
  await createFixtureRepository(directory);
  const destination = await createTemporaryDirectory();
  extractRevision(directory, "v1.0.0", destination);
  const source = await readFile(join(destination, "lib/main.ts"), "utf8");
  expect(source).toContain("export function foo()");
  expect(source).not.toContain("export function bar()");
});

test("throws for a missing revision", async () => {
  const directory = await createTemporaryDirectory();
  await createFixtureRepository(directory);
  expect(() => extractRevision(directory, "v9.9.9", directory)).toThrow(
    /^Could not extract v9\.9\.9: /,
  );
});
