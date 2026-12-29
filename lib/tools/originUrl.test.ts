import { expect, test } from "vitest";

import { createFixtureRepository } from "../../tests/createFixtureRepository.ts";
import { git } from "../../tests/git.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { originUrl } from "./originUrl.ts";

test("returns the address of the origin remote, if any", async () => {
  const directory = await createTemporaryDirectory();
  await createFixtureRepository(directory);
  expect(originUrl(directory)).toBe("https://github.com/example/fixture.git");
  git(directory, ["remote", "remove", "origin"]);
  expect(originUrl(directory)).toBeUndefined();
});
