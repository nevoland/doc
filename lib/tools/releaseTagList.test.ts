import { expect, test } from "vitest";

import { git } from "../../tests/git.ts";
import { writeFileMap } from "../../tests/writeFileMap.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { releaseTagList } from "./releaseTagList.ts";

test("lists the stable tags in semantic version order, with their commit and whether they hold a TypeDoc configuration", async () => {
  const directory = await createTemporaryDirectory();
  git(directory, ["init", "--quiet", "--initial-branch=main"]);
  await writeFileMap(directory, { "README.md": "# Read me\n" });
  git(directory, ["add", "--all"]);
  git(directory, ["commit", "--quiet", "--message", "First"]);
  git(directory, ["tag", "v0.1.0"]);
  const first = git(directory, ["rev-parse", "HEAD"]);
  await writeFileMap(directory, {
    "typedoc.config.cjs": "module.exports = {};\n",
  });
  git(directory, ["add", "--all"]);
  git(directory, ["commit", "--quiet", "--message", "Second"]);
  const second = git(directory, ["rev-parse", "HEAD"]);
  git(directory, ["tag", "--annotate", "v1.10.0", "--message", "v1.10.0"]);
  git(directory, ["tag", "v1.9.2"]);
  git(directory, ["tag", "v2.0.0-beta.1"]);
  git(directory, ["tag", "latest"]);
  expect(releaseTagList(directory)).toEqual([
    {
      commit: first,
      documented: false,
      major: 0,
      name: "v0.1.0",
      version: "0.1.0",
    },
    {
      commit: second,
      documented: true,
      major: 1,
      name: "v1.9.2",
      version: "1.9.2",
    },
    {
      commit: second,
      documented: true,
      major: 1,
      name: "v1.10.0",
      version: "1.10.0",
    },
  ]);
});

test("returns nothing without tags", async () => {
  const directory = await createTemporaryDirectory();
  git(directory, ["init", "--quiet", "--initial-branch=main"]);
  expect(releaseTagList(directory)).toEqual([]);
});
