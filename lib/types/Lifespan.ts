/**
 * Versions that added and removed a top-level export.
 */
export type Lifespan = {
  /**
   * Version that added it, or `next` when no release has it yet.
   */
  since?: string;
  /**
   * First later version that no longer has it, or `next` when only the default branch dropped it.
   */
  removed?: string;
};
