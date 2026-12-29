import type { ReleaseTag } from "../types.ts";
import { compareVersions } from "./compareVersions.ts";

/**
 * Returns the tags to render: the highest tag of each major version, by semantic version order, when it holds a TypeDoc configuration, highest major version first.
 *
 * A major version whose highest tag has no configuration is left out, rather than shown with an older tag.
 */
export function versionList(tagList: readonly ReleaseTag[]): ReleaseTag[] {
  const highestMap = tagList.reduce<Record<number, ReleaseTag>>((map, tag) => {
    const highest = map[tag.major];
    return highest === undefined ||
      compareVersions(tag.version, highest.version) > 0
      ? { ...map, [tag.major]: tag }
      : map;
  }, {});
  return Object.values(highestMap)
    .filter((tag) => tag.documented)
    .sort((a, b) => b.major - a.major);
}
