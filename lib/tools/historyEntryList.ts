import type { History, HistoryEntry, ReleaseTag } from "../types.ts";

/**
 * Returns the exports of every tag of `tagList`, in its order, which is semantic version order, then those of `next`, as `lifespanMap` reads them. A tag that `history` lacks, such as one without TypeDoc configuration, has unknown exports, and so has `next` without `nextNameList`.
 */
export function historyEntryList(
  tagList: readonly ReleaseTag[],
  history: History,
  nextNameList?: readonly string[],
): HistoryEntry[] {
  return [
    ...tagList.map(({ commit, name, version }): HistoryEntry => {
      const record = history.tagMap[name];
      return record?.commit === commit
        ? { nameList: record.nameList, version }
        : { version };
    }),
    nextNameList === undefined
      ? { version: "next" }
      : { nameList: nextNameList, version: "next" },
  ];
}
