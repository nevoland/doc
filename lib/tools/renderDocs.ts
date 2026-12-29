import { existsSync } from "node:fs";
import { join } from "node:path";

import { Application, TSConfigReader, type TypeDocOptions } from "typedoc";

import type { LifespanMap, SourceLink } from "../types.ts";
import { addLifespanTags } from "./addLifespanTags.ts";
import { documentedOptions } from "./documentedOptions.ts";
import { readTypeDocConfig } from "./readTypeDocConfig.ts";

/**
 * Renders the HTML documentation of the package in `directory` into `out`, with the options of its TypeDoc configuration that tell what to document, and the generator's own for the rest. Throws when TypeDoc reports an error.
 *
 * TypeScript's type checking is skipped: TypeDoc's TypeScript may not know everything that the project's own does.
 */
export async function renderDocs({
  directory,
  lifespan,
  logLevel = "Warn",
  menuScript,
  name,
  out,
  sourceLink,
}: {
  /**
   * Folder of the package, which holds its `typedoc.config.cjs`.
   */
  directory: string;
  /**
   * Versions that added and removed each top-level export, shown on their pages.
   */
  lifespan?: LifespanMap;
  /**
   * Lowest level of the messages of TypeDoc to print.
   */
  logLevel?: TypeDocOptions["logLevel"];
  /**
   * Script to load on every page, such as the version menu.
   */
  menuScript?: string;
  /**
   * Name shown in the title of the pages.
   */
  name: string;
  /**
   * Folder to render into, emptied first.
   */
  out: string;
  /**
   * Options that link sources to a revision on GitHub, instead of the commit that Git finds for `directory`.
   */
  sourceLink?: SourceLink;
}): Promise<void> {
  const options = documentedOptions(readTypeDocConfig(directory), directory);
  const readme = join(directory, "README.md");
  const app = await Application.bootstrap(
    {
      readme: existsSync(readme) ? readme : "none",
      ...options,
      ...(menuScript === undefined ? {} : { customJs: menuScript }),
      ...(sourceLink === undefined ? {} : { ...sourceLink, disableGit: true }),
      // Source paths start at the root of the package, also in links built from `sourceLinkTemplate`
      displayBasePath: directory,
      hideGenerator: true,
      logLevel,
      name,
      skipErrorChecking: true,
    },
    [new TSConfigReader()],
  );
  if (lifespan !== undefined) {
    addLifespanTags(app, lifespan);
  }
  const project = app.logger.hasErrors() ? undefined : await app.convert();
  if (project === undefined) {
    throw new Error(`TypeDoc could not convert ${name}`);
  }
  app.validate(project);
  await app.generateDocs(project, out);
  if (app.logger.hasErrors()) {
    throw new Error(`TypeDoc reported errors while rendering ${name}`);
  }
}
