import { rm } from "node:fs/promises";

import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { extractRevision } from "./extractRevision.ts";
import { installDependencies } from "./installDependencies.ts";

/**
 * Writes the files of `tagName` from the repository in `directory` into a temporary folder, installs its dependencies, and returns the folder. Throws, leaving nothing behind, when either fails.
 */
export async function prepareRelease(
  directory: string,
  tagName: string,
): Promise<string> {
  const source = await createTemporaryDirectory();
  try {
    extractRevision(directory, tagName, source);
    await installDependencies(source);
    return source;
  } catch (error) {
    await rm(source, { force: true, recursive: true });
    throw error;
  }
}
