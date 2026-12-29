import type { LifespanMap } from "./LifespanMap.ts";
import type { Manifest } from "./Manifest.ts";
import type { ReleaseTag } from "./ReleaseTag.ts";

/**
 * Major version to render, with what its render is made from.
 */
export type ReleasePlan = {
  /**
   * Folder of the major version, such as `<out>/v2`.
   */
  folder: string;
  /**
   * Versions that added and removed each of its top-level exports.
   */
  lifespan: LifespanMap;
  /**
   * Manifest of its render, which a previous render must match to be reused.
   */
  manifest: Manifest;
  /**
   * Highest tag of the major version.
   */
  tag: ReleaseTag;
};
