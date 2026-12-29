import { expect, test } from "vitest";

import type { ReleaseTag } from "../types.ts";
import { historyEntryList } from "./historyEntryList.ts";

function tag(version: string, commit: string, documented = true): ReleaseTag {
  return {
    commit,
    documented,
    major: Number(version.split(".")[0]),
    name: `v${version}`,
    version,
  };
}

test("lists the exports of each tag, then of next", () => {
  expect(
    historyEntryList(
      [tag("0.1.0", "a", false), tag("1.0.0", "b"), tag("1.1.0", "c")],
      {
        format: 1,
        tagMap: {
          "v1.0.0": { commit: "b", nameList: ["foo"] },
          "v1.1.0": { commit: "c", nameList: ["bar", "foo"] },
        },
      },
      ["bar"],
    ),
  ).toEqual([
    { version: "0.1.0" },
    { nameList: ["foo"], version: "1.0.0" },
    { nameList: ["bar", "foo"], version: "1.1.0" },
    { nameList: ["bar"], version: "next" },
  ]);
});

test("ignores the exports of a tag that now points to another commit, and those of next when unknown", () => {
  expect(
    historyEntryList([tag("1.0.0", "b")], {
      format: 1,
      tagMap: { "v1.0.0": { commit: "old", nameList: ["foo"] } },
    }),
  ).toEqual([{ version: "1.0.0" }, { version: "next" }]);
});
