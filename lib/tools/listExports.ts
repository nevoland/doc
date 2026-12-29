import { Application, TSConfigReader } from "typedoc";

import { documentedOptions } from "./documentedOptions.ts";
import { readTypeDocConfig } from "./readTypeDocConfig.ts";
import { topReflectionMap } from "./topReflectionMap.ts";

/**
 * Returns the names of the top-level exports that TypeDoc documents for the package in `directory`, as `topReflectionMap` keys them, without rendering. It works without installing dependencies, so exports that come from a dependency may be missing. Throws when TypeDoc can't convert the package.
 */
export async function listExports(directory: string): Promise<string[]> {
  const app = await Application.bootstrap(
    {
      ...documentedOptions(readTypeDocConfig(directory), directory),
      logLevel: "Error",
      readme: "none",
      skipErrorChecking: true,
    },
    [new TSConfigReader()],
  );
  const project = app.logger.hasErrors() ? undefined : await app.convert();
  if (project === undefined) {
    throw new Error("TypeDoc could not convert it");
  }
  return Object.keys(topReflectionMap(project)).sort();
}
