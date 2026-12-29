import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { errorMessage } from "./errorMessage.ts";

const execFileAsync = promisify(execFile);

/**
 * Installs the dependencies of the package in `directory` from its lock file, without running their scripts, so that the types it imports resolve.
 */
export async function installDependencies(directory: string): Promise<void> {
  try {
    await execFileAsync(
      "npm",
      ["ci", "--ignore-scripts", "--no-audit", "--no-fund", "--loglevel=error"],
      { cwd: directory, maxBuffer: 1024 ** 3 },
    );
  } catch (error) {
    const { stderr } = error as { stderr?: unknown };
    const detail =
      typeof stderr === "string" && stderr.trim() !== ""
        ? stderr.trim()
        : errorMessage(error);
    throw new Error(`npm ci failed: ${detail}`);
  }
}
