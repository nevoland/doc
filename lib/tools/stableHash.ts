import { createHash } from "node:crypto";

/**
 * Returns `value` with the keys of its objects sorted, at every depth.
 */
function sortedValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortedValue);
  }
  if (typeof value === "object" && value != null) {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([key, item]) => [key, sortedValue(item)]),
    );
  }
  return value;
}

/**
 * Returns a short hash of a JSON value, the same for equal values whatever the order of their keys.
 */
export function stableHash(value: unknown): string {
  return createHash("sha256")
    .update(JSON.stringify(sortedValue(value)))
    .digest("hex")
    .slice(0, 16);
}
