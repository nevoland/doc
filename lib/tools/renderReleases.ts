import { rm } from "node:fs/promises";
import { join } from "node:path";

import type { ReleasePlan, Reporter } from "../types.ts";
import { errorMessage } from "./errorMessage.ts";
import { prepareRelease } from "./prepareRelease.ts";
import { readManifest } from "./readManifest.ts";
import { readPackageName } from "./readPackageName.ts";
import { renderDocs } from "./renderDocs.ts";
import { renderInPlace } from "./renderInPlace.ts";
import { sameManifest } from "./sameManifest.ts";
import { sourceLink } from "./sourceLink.ts";
import { writeJsonFile } from "./writeJsonFile.ts";

/**
 * Renders the major versions of `planList` into their folders, along with their manifests, except those whose previous render matches. Their dependencies are installed in parallel, then they are rendered one after the other. A version that fails keeps its previous render, if any, with a warning.
 */
export async function renderReleases({
  directory,
  menuScript,
  planList,
  remoteUrl,
  reporter,
}: {
  directory: string;
  menuScript: string;
  planList: readonly ReleasePlan[];
  remoteUrl: string | undefined;
  reporter: Reporter;
}): Promise<void> {
  const reusableList = await Promise.all(
    planList.map(async ({ folder, manifest }) =>
      sameManifest(await readManifest(folder), manifest),
    ),
  );
  const pendingList = planList.filter((plan, index) => {
    if (reusableList[index] === true) {
      reporter.info(`Reusing v${plan.tag.major} (${plan.tag.version})`);
      return false;
    }
    return true;
  });
  // Started together, and never rejected, so that a failure waits for its turn to be reported
  const preparationList = pendingList.map((plan) => ({
    plan,
    preparation: prepareRelease(directory, plan.tag.name).then(
      (source) => ({ source }),
      (error: unknown) => ({ error }),
    ),
  }));
  for (const { plan, preparation } of preparationList) {
    const { folder, lifespan, manifest, tag } = plan;
    const label = `v${tag.major} (${tag.version})`;
    reporter.info(`Rendering ${label}`);
    const prepared = await preparation;
    try {
      if ("error" in prepared) {
        throw prepared.error;
      }
      const name = await readPackageName(prepared.source);
      await renderInPlace(folder, async (staging) => {
        await renderDocs({
          directory: prepared.source,
          lifespan,
          logLevel: "Error",
          menuScript,
          name: `${name} ${tag.version}`,
          out: staging,
          sourceLink: sourceLink(remoteUrl, tag.name),
        });
        await writeJsonFile(join(staging, ".manifest.json"), manifest);
      });
    } catch (error) {
      reporter.warn(
        `Could not render ${label}, ${(await readManifest(folder)) === undefined ? "so it is left out" : "so it keeps its previous render"}: ${errorMessage(error)}`,
      );
    } finally {
      if ("source" in prepared) {
        await rm(prepared.source, { force: true, recursive: true });
      }
    }
  }
}
