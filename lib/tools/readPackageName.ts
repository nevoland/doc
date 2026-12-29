import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";

/**
 * Returns the name of the package in `directory`, from its `package.json`, or the name of the folder when it has none.
 */
export async function readPackageName(directory: string): Promise<string> {
  try {
    const { name } = JSON.parse(
      await readFile(join(directory, "package.json"), "utf8"),
    ) as { name?: unknown };
    return typeof name === "string" && name !== "" ? name : basename(directory);
  } catch {
    return basename(directory);
  }
}
