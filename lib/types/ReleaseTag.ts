/**
 * Stable release tag of a repository, such as `v2.3.0`.
 */
export type ReleaseTag = {
  /**
   * Name of the tag, such as `v2.3.0`.
   */
  name: string;
  /**
   * Version of the tag, such as `2.3.0`.
   */
  version: string;
  /**
   * Major version of the tag, such as `2`.
   */
  major: number;
  /**
   * Commit that the tag points to.
   */
  commit: string;
  /**
   * Whether the tag holds a TypeDoc configuration, `typedoc.config.cjs`.
   */
  documented: boolean;
};
