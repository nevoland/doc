import type { Reporter } from "#lib";

/**
 * Returns a reporter that records each line, prefixed with its kind, such as `info: Rendering next`.
 */
export function createRecordingReporter(): {
  lineList: string[];
  reporter: Reporter;
} {
  const lineList: string[] = [];
  return {
    lineList,
    reporter: {
      info(line) {
        lineList.push(`info: ${line}`);
      },
      warn(line) {
        lineList.push(`warn: ${line}`);
      },
    },
  };
}
