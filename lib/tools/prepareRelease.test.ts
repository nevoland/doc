import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test } from "vitest";

import { createFixtureRepository } from "../../tests/createFixtureRepository.ts";
import { git } from "../../tests/git.ts";
import { writeFileMap } from "../../tests/writeFileMap.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { prepareRelease } from "./prepareRelease.ts";

test("extracts a tag and installs its dependencies", async () => {
  const directory = await createTemporaryDirectory();
  git(directory, ["init", "--quiet", "--initial-branch=main"]);
  // A dependency in the repository itself installs without network
  await writeFileMap(directory, {
    "local/package.json": '{ "name": "local", "version": "1.0.0" }\n',
    "package.json": `${JSON.stringify({
      dependencies: { local: "file:local" },
      name: "package",
      private: true,
      version: "0.0.0",
    })}\n`,
    "package-lock.json": `${JSON.stringify({
      lockfileVersion: 3,
      name: "package",
      packages: {
        "": {
          dependencies: { local: "file:local" },
          name: "package",
          version: "0.0.0",
        },
        local: { version: "1.0.0" },
        "node_modules/local": { link: true, resolved: "local" },
      },
      requires: true,
      version: "0.0.0",
    })}\n`,
  });
  git(directory, ["add", "--all"]);
  git(directory, ["commit", "--quiet", "--message", "First"]);
  git(directory, ["tag", "v1.0.0"]);
  const source = await prepareRelease(directory, "v1.0.0");
  expect(
    JSON.parse(
      await readFile(join(source, "node_modules/local/package.json"), "utf8"),
    ),
  ).toEqual({ name: "local", version: "1.0.0" });
});

test("throws when the dependencies can't be installed", async () => {
  const directory = await createTemporaryDirectory();
  await createFixtureRepository(directory);
  git(directory, ["rm", "--quiet", "package-lock.json"]);
  git(directory, ["commit", "--quiet", "--message", "Without lock file"]);
  git(directory, ["tag", "v3.0.0"]);
  await expect(prepareRelease(directory, "v3.0.0")).rejects.toThrow(
    /^npm ci failed: /,
  );
});
