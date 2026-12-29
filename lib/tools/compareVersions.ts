/**
 * Compares two stable versions, such as `1.10.0` and `1.9.2`, by semantic version precedence.
 *
 * @returns A negative number when `a` comes first, a positive number when `b` does, and zero when they are equal.
 */
export function compareVersions(a: string, b: string): number {
  const partListB = b.split(".").map(Number);
  return (
    a
      .split(".")
      .map(Number)
      .map((part, index) => part - (partListB[index] ?? 0))
      .find((difference) => difference !== 0) ?? 0
  );
}
