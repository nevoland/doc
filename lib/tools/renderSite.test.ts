import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

import { expect, test } from "vitest";

import { createFixtureRepository } from "../../tests/createFixtureRepository.ts";
import { createRecordingReporter } from "../../tests/createRecordingReporter.ts";
import { writeFileMap } from "../../tests/writeFileMap.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { renderSite } from "./renderSite.ts";

test("renders each major version and next, then reuses the major versions on the next run", async () => {
  const directory = await createTemporaryDirectory();
  await createFixtureRepository(directory);
  const out = join(await createTemporaryDirectory(), "doc");
  // Leftovers of an interrupted run, and a major version that is no longer documented
  await writeFileMap(out, {
    ".render-v2/index.html": "partial",
    "v3/index.html": "stale",
  });
  const firstRun = createRecordingReporter();
  const versionList = await renderSite({
    directory,
    out,
    reporter: firstRun.reporter,
  });
  expect(versionList).toEqual([
    { name: "next", path: "next/" },
    { name: "v2", path: "v2/", version: "2.0.0" },
    { name: "v1", path: "v1/", version: "1.1.0" },
  ]);
  expect(firstRun.lineList).toEqual([
    "info: Listing the exports of v1.0.0",
    "info: Listing the exports of v1.1.0",
    "info: Listing the exports of v2.0.0",
    "info: Listing the exports of next",
    "info: Rendering v2 (2.0.0)",
    "info: Rendering v1 (1.1.0)",
    "info: Removing v3, whose major version is no longer documented",
    "info: Rendering next",
  ]);
  expect((await readdir(out)).sort()).toEqual([
    "history.json",
    "index.html",
    "next",
    "v1",
    "v2",
    "versions.json",
  ]);
  expect(
    JSON.parse(await readFile(join(out, "versions.json"), "utf8")),
  ).toEqual(versionList);
  expect(await readFile(join(out, "index.html"), "utf8")).toContain(
    'content="0; url=v2/"',
  );
  const secondRun = createRecordingReporter();
  await renderSite({ directory, out, reporter: secondRun.reporter });
  expect(secondRun.lineList).toEqual([
    "info: Listing the exports of next",
    "info: Reusing v2 (2.0.0)",
    "info: Reusing v1 (1.1.0)",
    "info: Rendering next",
  ]);
});
