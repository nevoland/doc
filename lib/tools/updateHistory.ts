import { HISTORY_FORMAT } from "../constants.ts";
import type { History, HistoryRecord, ReleaseTag, Reporter } from "../types.ts";
import { errorMessage } from "./errorMessage.ts";
import { listRevisionExports } from "./listRevisionExports.ts";

/**
 * Returns the history of the documented tags of `tagList`, listing the exports of those that `history` lacks, or that now point to another commit, one after the other. A tag whose exports can't be listed is left out, with a warning, and listed again on the next run. Tags that no longer exist are dropped.
 */
export async function updateHistory({
  directory,
  history,
  reporter,
  tagList,
}: {
  directory: string;
  history: History;
  reporter: Reporter;
  tagList: readonly ReleaseTag[];
}): Promise<History> {
  const tagMap = await tagList
    .filter(({ documented }) => documented)
    .reduce<Promise<Record<string, HistoryRecord>>>(async (previous, tag) => {
      const map = await previous;
      const record = history.tagMap[tag.name];
      if (record?.commit === tag.commit) {
        return { ...map, [tag.name]: record };
      }
      reporter.info(`Listing the exports of ${tag.name}`);
      try {
        const nameList = await listRevisionExports(directory, tag.name);
        return { ...map, [tag.name]: { commit: tag.commit, nameList } };
      } catch (error) {
        reporter.warn(
          `Could not list the exports of ${tag.name}, so the versions that added and removed them around it are unknown: ${errorMessage(error)}`,
        );
        return map;
      }
    }, Promise.resolve({}));
  return { format: HISTORY_FORMAT, tagMap };
}
