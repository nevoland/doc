import { parseArgs } from "node:util";

import type { CommandOptions } from "../types.ts";

/**
 * Returns the options of the command line. Throws on an unknown option, a missing value, or an argument that isn't an option.
 */
export function parseOptions(argumentList: readonly string[]): CommandOptions {
  const { values } = parseArgs({
    args: [...argumentList],
    options: {
      help: { short: "h", type: "boolean" },
      out: { type: "string" },
      version: { type: "boolean" },
      versions: { type: "boolean" },
    },
    strict: true,
  });
  return {
    help: values.help === true,
    out: values.out ?? "doc",
    version: values.version === true,
    versions: values.versions === true,
  };
}
