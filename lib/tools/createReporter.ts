import process from "node:process";

import type { Reporter } from "../types.ts";

/**
 * Escapes the characters that end or break a workflow command of GitHub Actions.
 */
function escapeCommand(text: string): string {
  return text
    .replaceAll("%", "%25")
    .replaceAll("\r", "%0D")
    .replaceAll("\n", "%0A");
}

/**
 * Returns a reporter that prints steps on the standard output, and problems on the standard error, as warning annotations when it runs in GitHub Actions.
 */
export function createReporter(): Reporter {
  return {
    info(line) {
      process.stdout.write(`${line}\n`);
    },
    warn(line) {
      console.warn(
        process.env.GITHUB_ACTIONS === "true"
          ? `::warning::${escapeCommand(line)}`
          : `Warning: ${line}`,
      );
    },
  };
}
