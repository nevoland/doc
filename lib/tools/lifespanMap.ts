import type { HistoryEntry, Lifespan, LifespanMap } from "../types.ts";

/**
 * Tells whether the exports of `entry` are known and include `name`.
 */
function hasName(entry: HistoryEntry, name: string): boolean {
  return entry.nameList?.includes(name) === true;
}

/**
 * Returns the first version of the uninterrupted run of `name` that ends at `index`, or `undefined` when a version of unknown exports interrupts it, since the export may predate it.
 */
function sinceVersion(
  entryList: readonly HistoryEntry[],
  index: number,
  name: string,
): string | undefined {
  const lastWithout = entryList
    .slice(0, index + 1)
    .findLastIndex((entry) => !hasName(entry, name));
  if (lastWithout === -1) {
    return entryList[0]?.version;
  }
  return entryList[lastWithout]?.nameList === undefined
    ? undefined
    : entryList[lastWithout + 1]?.version;
}

/**
 * Returns the first version after `index` without `name`, or `undefined` when every later version has it, or when a version of unknown exports comes first.
 */
function removedVersion(
  entryList: readonly HistoryEntry[],
  index: number,
  name: string,
): string | undefined {
  const firstWithout = entryList
    .slice(index + 1)
    .find((entry) => !hasName(entry, name));
  return firstWithout?.nameList === undefined
    ? undefined
    : firstWithout.version;
}

/**
 * Returns the versions that added and removed each top-level export of the version at `index` of `entryList`, which lists every stable tag in semantic version order, then `next`.
 *
 * - "Since" is the first version of the export's uninterrupted run up to that version, such as `2.1.0` for an export removed in `2.0.0` and added back in `2.1.0`. A run that reaches the first tag gives that tag, and a run that reaches a version of unknown exports, such as a tag without TypeDoc configuration, gives nothing.
 * - "Removed" is the first later version without the export, `next` when only the default branch dropped it, and nothing when a version of unknown exports comes first.
 *
 * Exports that the version itself doesn't list get neither.
 */
export function lifespanMap(
  entryList: readonly HistoryEntry[],
  index: number,
): LifespanMap {
  return Object.fromEntries(
    (entryList[index]?.nameList ?? []).map((name): [string, Lifespan] => {
      const since = sinceVersion(entryList, index, name);
      const removed = removedVersion(entryList, index, name);
      return [
        name,
        {
          ...(removed === undefined ? {} : { removed }),
          ...(since === undefined ? {} : { since }),
        },
      ];
    }),
  );
}
