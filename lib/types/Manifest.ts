/**
 * What a rendered version was made from, kept in its folder as `.manifest.json`, so that a later run reuses it when nothing changed.
 */
export type Manifest = {
  /**
   * Name of the tag, such as `v2.3.0`.
   */
  tag: string;
  /**
   * Commit that the tag pointed to.
   */
  commit: string;
  /**
   * Hash of the versions that added and removed its exports.
   */
  lifespan: string;
  /**
   * Version of the generator that rendered it.
   */
  generator: string;
};
