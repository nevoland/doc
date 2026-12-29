import { mkdtemp, realpath } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Creates an empty temporary folder and returns its real path, so that the paths that TypeScript and TypeDoc derive from it match.
 */
export async function createTemporaryDirectory(): Promise<string> {
  return realpath(await mkdtemp(join(tmpdir(), "nevoland-doc-")));
}
