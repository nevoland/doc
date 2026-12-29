import { rm } from "node:fs/promises";

import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { extractRevision } from "./extractRevision.ts";
import { listExports } from "./listExports.ts";

/**
 * Returns the names of the top-level exports of `revision`, such as a tag or `HEAD`, of the repository in `directory`, as `listExports` gives them.
 */
export async function listRevisionExports(
  directory: string,
  revision: string,
): Promise<string[]> {
  const source = await createTemporaryDirectory();
  try {
    extractRevision(directory, revision, source);
    return await listExports(source);
  } finally {
    await rm(source, { force: true, recursive: true });
  }
}
