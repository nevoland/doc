import { createRequire } from "node:module";
import { join } from "node:path";

import { CONFIG_FILE } from "../constants.ts";

/**
 * Returns the options of the TypeDoc configuration of `directory`, its `typedoc.config.cjs`. Throws when it is missing.
 */
export function readTypeDocConfig(directory: string): Record<string, unknown> {
  const config: unknown = createRequire(import.meta.url)(
    join(directory, CONFIG_FILE),
  );
  return typeof config === "object" && config != null
    ? (config as Record<string, unknown>)
    : {};
}
