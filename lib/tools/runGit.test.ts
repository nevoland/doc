import { expect, test } from "vitest";

import { createFixtureRepository } from "../../tests/createFixtureRepository.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { runGit } from "./runGit.ts";

test("returns the output of Git without the line breaks around it, with its input", async () => {
  const directory = await createTemporaryDirectory();
  await createFixtureRepository(directory);
  expect(runGit(directory, ["log", "-1", "--format=%n%s%n", "v1.0.0"])).toBe(
    "v1.0.0",
  );
  expect(
    runGit(directory, ["cat-file", "--batch-check=%(objecttype)"], "v1.0.0\n"),
  ).toBe("commit");
});

test("throws with what Git printed when it fails", async () => {
  const directory = await createTemporaryDirectory();
  await createFixtureRepository(directory);
  expect(() => runGit(directory, ["rev-parse", "--verify", "missing"])).toThrow(
    "git rev-parse --verify missing failed: fatal: Needed a single revision",
  );
});
