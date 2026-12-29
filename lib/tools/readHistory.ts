import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { HISTORY_FORMAT } from "../constants.ts";
import type { History } from "../types.ts";

/**
 * Returns the history kept in `out`, its `history.json`, or an empty one when it is missing or has another format.
 */
export async function readHistory(out: string): Promise<History> {
  try {
    const history = JSON.parse(
      await readFile(join(out, "history.json"), "utf8"),
    ) as History;
    if (history.format === HISTORY_FORMAT) {
      return history;
    }
  } catch {
    // Missing or unreadable: every tag gets listed
  }
  return { format: HISTORY_FORMAT, tagMap: {} };
}
