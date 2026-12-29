import { readFile } from "node:fs/promises";
import { join } from "node:path";

import type { Manifest } from "../types.ts";

/**
 * Returns the manifest of a rendered version in `folder`, its `.manifest.json`, or `undefined` when it is missing.
 */
export async function readManifest(
  folder: string,
): Promise<Manifest | undefined> {
  try {
    return JSON.parse(
      await readFile(join(folder, ".manifest.json"), "utf8"),
    ) as Manifest;
  } catch {
    return undefined;
  }
}
