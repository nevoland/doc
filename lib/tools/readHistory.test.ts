import { join } from "node:path";

import { expect, test } from "vitest";

import { HISTORY_FORMAT } from "../constants.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { readHistory } from "./readHistory.ts";
import { writeJsonFile } from "./writeJsonFile.ts";

const HISTORY = {
  format: HISTORY_FORMAT,
  tagMap: { "v1.0.0": { commit: "abc", nameList: ["foo"] } },
};

test("reads the history kept in the folder", async () => {
  const out = await createTemporaryDirectory();
  await writeJsonFile(join(out, "history.json"), HISTORY);
  expect(await readHistory(out)).toEqual(HISTORY);
});

test("starts again from an empty history when it is missing or has another format", async () => {
  const out = await createTemporaryDirectory();
  expect(await readHistory(out)).toEqual({
    format: HISTORY_FORMAT,
    tagMap: {},
  });
  await writeJsonFile(join(out, "history.json"), { ...HISTORY, format: 0 });
  expect(await readHistory(out)).toEqual({
    format: HISTORY_FORMAT,
    tagMap: {},
  });
});
