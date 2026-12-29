/**
 * Version listed in `versions.json`, which the version menu reads.
 */
export type VersionEntry = {
  /**
   * Name shown in the menu, such as `v2` or `next`.
   */
  name: string;
  /**
   * Folder of the version, relative to the root of the documentation, such as `v2/`.
   */
  path: string;
  /**
   * Exact version, such as `2.3.0`, missing for `next`.
   */
  version?: string;
};
