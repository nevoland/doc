import { execFileSync } from "node:child_process";

/**
 * Environment of the Git commands, which ignores the configuration of the machine, such as commit signing, and commits with a fixed identity.
 */
const GIT_ENV = {
  ...process.env,
  GIT_AUTHOR_EMAIL: "test@example.com",
  GIT_AUTHOR_NAME: "Test",
  GIT_COMMITTER_EMAIL: "test@example.com",
  GIT_COMMITTER_NAME: "Test",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
};

/**
 * Runs Git with `argumentList` in `directory`, and returns its trimmed output.
 */
export function git(
  directory: string,
  argumentList: readonly string[],
): string {
  return execFileSync("git", argumentList, {
    cwd: directory,
    encoding: "utf8",
    env: GIT_ENV,
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}
