import { writeFile } from "node:fs/promises";

/**
 * Writes `value` as indented JSON into the file at `path`.
 */
export async function writeJsonFile(
  path: string,
  value: unknown,
): Promise<void> {
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`);
}
