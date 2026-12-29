import { rename, rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";

/**
 * Calls `render` with a staging folder next to `folder`, then replaces `folder` with it. When `render` throws, `folder` stays as it was.
 */
export async function renderInPlace(
  folder: string,
  render: (staging: string) => Promise<void>,
): Promise<void> {
  const staging = join(dirname(folder), `.render-${basename(folder)}`);
  try {
    await render(staging);
    await rm(folder, { force: true, recursive: true });
    await rename(staging, folder);
  } finally {
    await rm(staging, { force: true, recursive: true });
  }
}
