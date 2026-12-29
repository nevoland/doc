#!/usr/bin/env node
import { resolve } from "node:path";
import process from "node:process";

import {
  createReporter,
  errorMessage,
  helpText,
  parseOptions,
  readPackageName,
  readVersion,
  renderDocs,
  renderSite,
} from "./tools.ts";

/**
 * Tells whether `error` comes from `parseArgs`, for an unknown option, a missing value or an unexpected argument.
 */
function isOptionError(error: unknown): boolean {
  const { code } = error as { code?: unknown };
  return typeof code === "string" && code.startsWith("ERR_PARSE_ARGS_");
}

try {
  const options = parseOptions(process.argv.slice(2));
  const directory = process.cwd();
  const out = resolve(directory, options.out);
  const reporter = createReporter();
  if (options.help) {
    process.stdout.write(helpText(await readVersion()));
  } else if (options.version) {
    process.stdout.write(`${await readVersion()}\n`);
  } else if (options.versions) {
    const versionList = await renderSite({ directory, out, reporter });
    reporter.info(
      `Rendered ${versionList.map(({ name }) => name).join(", ")} into ${options.out}`,
    );
  } else {
    await renderDocs({
      directory,
      name: await readPackageName(directory),
      out,
    });
    reporter.info(`Rendered the documentation into ${options.out}`);
  }
} catch (error) {
  if (isOptionError(error)) {
    console.error(`${errorMessage(error)}\nRun doc --help for the options.`);
    process.exitCode = 2;
  } else {
    console.error(errorMessage(error));
    process.exitCode = 1;
  }
}
