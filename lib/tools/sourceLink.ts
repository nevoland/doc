import type { SourceLink } from "../types.ts";

/**
 * Returns the TypeDoc options that link sources to `revision` on GitHub, from the address of the `origin` remote, or `undefined` when it isn't a GitHub repository.
 */
export function sourceLink(
  remoteUrl: string | undefined,
  revision: string,
): SourceLink | undefined {
  const match = /github\.com[/:]([^/]+)\/([^/]+?)(?:\.git)?\/?$/.exec(
    remoteUrl ?? "",
  );
  if (match == null) {
    return undefined;
  }
  const [, owner, name] = match;
  return {
    gitRevision: revision,
    sourceLinkTemplate: `https://github.com/${owner}/${name}/blob/{gitRevision}/{path}#L{line}`,
  };
}
