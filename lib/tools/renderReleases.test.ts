import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test } from "vitest";

import { createFixtureRepository } from "../../tests/createFixtureRepository.ts";
import { createRecordingReporter } from "../../tests/createRecordingReporter.ts";
import { writeFileMap } from "../../tests/writeFileMap.ts";
import type { Manifest, ReleasePlan } from "../types.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { renderReleases } from "./renderReleases.ts";
import { writeJsonFile } from "./writeJsonFile.ts";

function plan(out: string, version: string): ReleasePlan {
  const major = Number(version.split(".")[0]);
  return {
    folder: join(out, `v${major}`),
    lifespan: {},
    manifest: {
      commit: "missing",
      generator: "1.0.0",
      lifespan: "123",
      tag: `v${version}`,
    },
    tag: {
      commit: "missing",
      documented: true,
      major,
      name: `v${version}`,
      version,
    },
  };
}

test("keeps the previous render of a version that fails, and leaves out one without", async () => {
  const directory = await createTemporaryDirectory();
  await createFixtureRepository(directory);
  const out = await createTemporaryDirectory();
  const previous: Manifest = {
    commit: "old",
    generator: "1.0.0",
    lifespan: "123",
    tag: "v8.0.0",
  };
  await writeFileMap(out, { "v8/index.html": "previous" });
  await writeJsonFile(join(out, "v8/.manifest.json"), previous);
  const { lineList, reporter } = createRecordingReporter();
  await renderReleases({
    directory,
    menuScript: join(out, "menu.js"),
    planList: [plan(out, "9.0.0"), plan(out, "8.1.0")],
    remoteUrl: undefined,
    reporter,
  });
  expect(lineList).toEqual([
    "info: Rendering v9 (9.0.0)",
    expect.stringMatching(
      /^warn: Could not render v9 \(9\.0\.0\), so it is left out: Could not extract v9\.0\.0: /,
    ),
    "info: Rendering v8 (8.1.0)",
    expect.stringMatching(
      /^warn: Could not render v8 \(8\.1\.0\), so it keeps its previous render: Could not extract v8\.1\.0: /,
    ),
  ]);
  expect(await readFile(join(out, "v8/index.html"), "utf8")).toBe("previous");
});
