import type { Manifest } from "../types.ts";

/**
 * Tells whether the render described by `manifest` can be reused for `expected`: it was made by the same version of the generator, from the same commit of the same tag, with the same versions that added and removed its exports.
 */
export function sameManifest(
  manifest: Manifest | undefined,
  expected: Manifest,
): boolean {
  return (
    manifest !== undefined &&
    manifest.tag === expected.tag &&
    manifest.commit === expected.commit &&
    manifest.lifespan === expected.lifespan &&
    manifest.generator === expected.generator
  );
}
