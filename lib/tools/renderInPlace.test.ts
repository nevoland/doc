import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test } from "vitest";

import { writeFileMap } from "../../tests/writeFileMap.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { renderInPlace } from "./renderInPlace.ts";

test("replaces the folder with what was rendered", async () => {
  const out = await createTemporaryDirectory();
  await writeFileMap(out, { "v1/old.html": "old" });
  await renderInPlace(join(out, "v1"), async (staging) => {
    await writeFileMap(staging, { "new.html": "new" });
  });
  expect(await readdir(join(out, "v1"))).toEqual(["new.html"]);
  expect(await readdir(out)).toEqual(["v1"]);
});

test("keeps the folder as it was when the render fails", async () => {
  const out = await createTemporaryDirectory();
  await writeFileMap(out, { "v1/old.html": "old" });
  await expect(
    renderInPlace(join(out, "v1"), async (staging) => {
      await writeFileMap(staging, { "new.html": "new" });
      await writeFile(join(staging, "partial.html"), "partial");
      throw new Error("Failed");
    }),
  ).rejects.toThrow("Failed");
  expect(await readFile(join(out, "v1/old.html"), "utf8")).toBe("old");
  expect(await readdir(out)).toEqual(["v1"]);
});
