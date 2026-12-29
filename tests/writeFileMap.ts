import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

/**
 * Writes the files of `fileMap`, keyed by their path relative to `directory`, creating their folders.
 */
export async function writeFileMap(
  directory: string,
  fileMap: Record<string, string>,
): Promise<void> {
  await Promise.all(
    Object.entries(fileMap).map(async ([path, content]) => {
      await mkdir(dirname(join(directory, path)), { recursive: true });
      await writeFile(join(directory, path), content);
    }),
  );
}
