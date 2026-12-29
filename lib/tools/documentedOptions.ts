import { isAbsolute, resolve } from "node:path";

import type { TypeDocOptions } from "typedoc";

/**
 * Options that tell what to document, along with every option whose name starts with `exclude`.
 */
const KEPT_OPTION_LIST: readonly string[] = [
  "entryPointStrategy",
  "entryPoints",
  "externalPattern",
  "readme",
  "tsconfig",
];

/**
 * Options that hold paths or glob patterns.
 */
const PATTERN_OPTION_LIST = ["entryPoints", "exclude", "externalPattern"];

/**
 * Returns `pattern` made absolute against `directory`, keeping its leading `!` when it negates.
 */
function absolutePattern(pattern: string, directory: string): string {
  if (pattern.startsWith("!")) {
    return `!${absolutePattern(pattern.slice(1), directory)}`;
  }
  return isAbsolute(pattern) ? pattern : resolve(directory, pattern);
}

/**
 * Returns the options of a TypeDoc configuration that tell what to document: its entry points, TypeScript configuration, readme and exclusions, with their paths made absolute against `directory`, where the configuration sits. The other options, such as plugins and output settings, are left out, so that the configuration of an older tag can be rendered with today's TypeDoc.
 */
export function documentedOptions(
  config: Record<string, unknown>,
  directory: string,
): TypeDocOptions {
  const kept = Object.fromEntries(
    Object.entries(config).filter(
      ([key]) => KEPT_OPTION_LIST.includes(key) || key.startsWith("exclude"),
    ),
  );
  const patternMap = Object.fromEntries(
    PATTERN_OPTION_LIST.flatMap((key) => {
      const value = kept[key];
      if (value === undefined) {
        return [];
      }
      const patternList = Array.isArray(value) ? value : [value];
      return [
        [
          key,
          patternList.map((pattern) =>
            absolutePattern(String(pattern), directory),
          ),
        ],
      ];
    }),
  );
  return {
    ...kept,
    ...patternMap,
    ...(typeof kept.readme === "string" && kept.readme !== "none"
      ? { readme: absolutePattern(kept.readme, directory) }
      : {}),
    tsconfig: absolutePattern(
      typeof kept.tsconfig === "string" ? kept.tsconfig : "tsconfig.json",
      directory,
    ),
  };
}
