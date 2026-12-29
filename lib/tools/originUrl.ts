import { runGit } from "./runGit.ts";

/**
 * Returns the address of the `origin` remote of the repository in `directory`, or `undefined` when it has none.
 */
export function originUrl(directory: string): string | undefined {
  try {
    return runGit(directory, ["remote", "get-url", "origin"]);
  } catch {
    return undefined;
  }
}
