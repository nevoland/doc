import type { HistoryRecord } from "./HistoryRecord.ts";

/**
 * Content of `history.json`, which keeps the top-level exports of each tag between runs.
 */
export type History = {
  /**
   * Format of the file, raised when the way exports are listed changes, so that they are listed again.
   */
  format: number;
  /**
   * Exports of each tag that could be listed, keyed by the name of the tag.
   */
  tagMap: Record<string, HistoryRecord>;
};
