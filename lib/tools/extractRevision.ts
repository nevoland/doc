import { execFileSync } from "node:child_process";

import { errorMessage } from "./errorMessage.ts";

/**
 * Writes the files of `revision`, such as a tag, from the repository in `directory` into `destination`, an existing folder.
 */
export function extractRevision(
  directory: string,
  revision: string,
  destination: string,
): void {
  try {
    const archive = execFileSync("git", ["archive", "--format=tar", revision], {
      cwd: directory,
      maxBuffer: 1024 ** 3,
      stdio: ["ignore", "pipe", "pipe"],
    });
    execFileSync("tar", ["-x", "-f", "-", "-C", destination], {
      input: archive,
      stdio: ["pipe", "ignore", "pipe"],
    });
  } catch (error) {
    const { stderr } = error as { stderr?: unknown };
    const detail =
      stderr instanceof Buffer && stderr.toString().trim() !== ""
        ? stderr.toString().trim()
        : errorMessage(error);
    throw new Error(`Could not extract ${revision}: ${detail}`);
  }
}
