/**
 * Top-level exports of a version, in the order of the versions that `lifespanMap` reads.
 */
export type HistoryEntry = {
  /**
   * Version, such as `2.3.0`, or `next` for the default branch.
   */
  version: string;
  /**
   * Names of the top-level exports, or `undefined` when they are unknown, such as for a tag without TypeDoc configuration.
   */
  nameList?: readonly string[];
};
