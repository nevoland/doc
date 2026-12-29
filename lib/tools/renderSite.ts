import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { ReleasePlan, Reporter, VersionEntry } from "../types.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { errorMessage } from "./errorMessage.ts";
import { forwardPage } from "./forwardPage.ts";
import { forwardPath } from "./forwardPath.ts";
import { historyEntryList } from "./historyEntryList.ts";
import { lifespanMap } from "./lifespanMap.ts";
import { listRevisionExports } from "./listRevisionExports.ts";
import { menuScript } from "./menuScript.ts";
import { originUrl } from "./originUrl.ts";
import { readHistory } from "./readHistory.ts";
import { readManifest } from "./readManifest.ts";
import { readPackageName } from "./readPackageName.ts";
import { readVersion } from "./readVersion.ts";
import { releaseTagList } from "./releaseTagList.ts";
import { renderDocs } from "./renderDocs.ts";
import { renderInPlace } from "./renderInPlace.ts";
import { renderReleases } from "./renderReleases.ts";
import { stableHash } from "./stableHash.ts";
import { updateHistory } from "./updateHistory.ts";
import { versionEntryList } from "./versionEntryList.ts";
import { versionList } from "./versionList.ts";
import { writeJsonFile } from "./writeJsonFile.ts";

/**
 * Renders the documentation site of the repository in `directory` into `out`, and returns the versions it lists:
 *
 * - `vN/`: the highest tag of each major version that holds a TypeDoc configuration, reused from a previous run when nothing it shows changed.
 * - `next/`: the working tree.
 * - `versions.json`: the versions, which the menu of every page lists.
 * - `index.html`: forwards to the highest major version, or to `next/`.
 * - `history.json`: the exports of each tag, from which the versions that added and removed each export are computed, kept so that the next run lists only new tags.
 *
 * Throws when `next` can't be rendered.
 */
export async function renderSite({
  directory,
  out,
  reporter,
}: {
  directory: string;
  out: string;
  reporter: Reporter;
}): Promise<VersionEntry[]> {
  await mkdir(out, { recursive: true });
  // Leftovers of an interrupted run
  await Promise.all(
    (await readdir(out))
      .filter((entry) => entry.startsWith(".render-"))
      .map((entry) => rm(join(out, entry), { force: true, recursive: true })),
  );
  const tagList = releaseTagList(directory);
  const history = await updateHistory({
    directory,
    history: await readHistory(out),
    reporter,
    tagList,
  });
  await writeJsonFile(join(out, "history.json"), history);
  reporter.info("Listing the exports of next");
  const nextNameList = await listRevisionExports(directory, "HEAD").catch(
    (error: unknown) => {
      reporter.warn(
        `Could not list the exports of next: ${errorMessage(error)}`,
      );
      return undefined;
    },
  );
  const entryList = historyEntryList(tagList, history, nextNameList);
  const [generator, name] = await Promise.all([
    readVersion(),
    readPackageName(directory),
  ]);
  const selectedList = versionList(tagList);
  const planList = selectedList.map((tag): ReleasePlan => {
    const lifespan = lifespanMap(
      entryList,
      entryList.findIndex(({ version }) => version === tag.version),
    );
    return {
      folder: join(out, `v${tag.major}`),
      lifespan,
      manifest: {
        commit: tag.commit,
        generator,
        lifespan: stableHash(lifespan),
        tag: tag.name,
      },
      tag,
    };
  });
  const scriptDirectory = await createTemporaryDirectory();
  try {
    const scriptPath = join(scriptDirectory, "menu.js");
    await writeFile(scriptPath, menuScript());
    await renderReleases({
      directory,
      menuScript: scriptPath,
      planList,
      remoteUrl: originUrl(directory),
      reporter,
    });
    const majorFolderList = selectedList.map(({ major }) => `v${major}`);
    await Promise.all(
      (await readdir(out))
        .filter(
          (entry) => /^v\d+$/.test(entry) && !majorFolderList.includes(entry),
        )
        .map((entry) => {
          reporter.info(
            `Removing ${entry}, whose major version is no longer documented`,
          );
          return rm(join(out, entry), { force: true, recursive: true });
        }),
    );
    reporter.info("Rendering next");
    await renderInPlace(join(out, "next"), (staging) =>
      renderDocs({
        directory,
        lifespan: lifespanMap(entryList, entryList.length - 1),
        menuScript: scriptPath,
        name: `${name} next`,
        out: staging,
      }),
    );
    const manifestList = await Promise.all(
      majorFolderList.map((folder) => readManifest(join(out, folder))),
    );
    const siteVersionList = versionEntryList(
      manifestList.filter((manifest) => manifest !== undefined),
    );
    await writeJsonFile(join(out, "versions.json"), siteVersionList);
    await writeFile(
      join(out, "index.html"),
      forwardPage(forwardPath(siteVersionList)),
    );
    return siteVersionList;
  } finally {
    await rm(scriptDirectory, { force: true, recursive: true });
  }
}
