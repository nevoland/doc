import { expect, test } from "vitest";

import { createFixtureRepository } from "../../tests/createFixtureRepository.ts";
import { createRecordingReporter } from "../../tests/createRecordingReporter.ts";
import { HISTORY_FORMAT } from "../constants.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { releaseTagList } from "./releaseTagList.ts";
import { updateHistory } from "./updateHistory.ts";

test("lists the exports of the tags that the history lacks, and drops the tags that no longer exist", async () => {
  const directory = await createTemporaryDirectory();
  await createFixtureRepository(directory);
  const tagList = releaseTagList(directory);
  const [first] = tagList;
  const { lineList, reporter } = createRecordingReporter();
  const history = await updateHistory({
    directory,
    history: {
      format: HISTORY_FORMAT,
      tagMap: {
        // Kept as it is, even though the tag has other exports, since it points to the same commit
        "v1.0.0": { commit: first?.commit ?? "", nameList: ["kept"] },
        "v1.1.0": { commit: "moved", nameList: ["old"] },
        "v1.2.0": { commit: "deleted", nameList: ["foo"] },
      },
    },
    reporter,
    tagList,
  });
  expect(lineList).toEqual([
    "info: Listing the exports of v1.1.0",
    "info: Listing the exports of v2.0.0",
  ]);
  expect(history).toEqual({
    format: HISTORY_FORMAT,
    tagMap: {
      "v1.0.0": { commit: first?.commit, nameList: ["kept"] },
      "v1.1.0": { commit: tagList[1]?.commit, nameList: ["bar", "foo", "qux"] },
      "v2.0.0": { commit: tagList[2]?.commit, nameList: ["bar", "qux"] },
    },
  });
});

test("leaves out a tag whose exports can't be listed, with a warning", async () => {
  const directory = await createTemporaryDirectory();
  await createFixtureRepository(directory);
  const { lineList, reporter } = createRecordingReporter();
  const history = await updateHistory({
    directory,
    history: { format: HISTORY_FORMAT, tagMap: {} },
    reporter,
    tagList: [
      {
        commit: "missing",
        documented: true,
        major: 9,
        name: "v9.9.9",
        version: "9.9.9",
      },
    ],
  });
  expect(history).toEqual({ format: HISTORY_FORMAT, tagMap: {} });
  expect(lineList).toEqual([
    "info: Listing the exports of v9.9.9",
    expect.stringMatching(
      /^warn: Could not list the exports of v9\.9\.9, so the versions that added and removed them around it are unknown: Could not extract v9\.9\.9: /,
    ),
  ]);
});
