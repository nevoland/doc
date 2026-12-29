/**
 * Returns the version of a stable release tag, such as `2.3.0` for `v2.3.0`, or `undefined` for any other tag, such as a prerelease.
 */
export function stableVersion(tagName: string): string | undefined {
  return /^v((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))$/.exec(
    tagName,
  )?.[1];
}
