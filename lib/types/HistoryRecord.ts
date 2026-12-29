/**
 * Top-level exports of a tag, as `history.json` keeps them.
 */
export type HistoryRecord = {
  /**
   * Commit that the tag pointed to when its exports were listed.
   */
  commit: string;
  /**
   * Names of the top-level exports.
   */
  nameList: string[];
};
