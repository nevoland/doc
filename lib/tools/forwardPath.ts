import type { VersionEntry } from "../types.ts";

/**
 * Returns the folder that the root of the documentation forwards to: the highest major version, or `next/` when no release has documentation.
 */
export function forwardPath(entryList: readonly VersionEntry[]): string {
  return (
    entryList.find(({ version }) => version !== undefined)?.path ?? "next/"
  );
}
