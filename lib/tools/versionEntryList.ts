import type { Manifest, VersionEntry } from "../types.ts";
import { compareVersions } from "./compareVersions.ts";
import { stableVersion } from "./stableVersion.ts";

/**
 * Returns the content of `versions.json` from the manifests of the rendered major versions: `next` first, then each major version, highest first.
 */
export function versionEntryList(
  manifestList: readonly Manifest[],
): VersionEntry[] {
  const releaseList = manifestList
    .flatMap(({ tag }) => {
      const version = stableVersion(tag);
      return version === undefined ? [] : [version];
    })
    .sort((a, b) => compareVersions(b, a))
    .map((version): VersionEntry => {
      const name = `v${version.split(".")[0]}`;
      return { name, path: `${name}/`, version };
    });
  return [{ name: "next", path: "next/" }, ...releaseList];
}
