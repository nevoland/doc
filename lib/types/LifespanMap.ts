import type { Lifespan } from "./Lifespan.ts";

/**
 * Versions that added and removed each top-level export of a version, keyed by its name.
 */
export type LifespanMap = Record<string, Lifespan>;
